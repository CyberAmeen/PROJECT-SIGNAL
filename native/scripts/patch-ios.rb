# PROJECT SIGNAL — wire our files into the generated Xcode project and add the WidgetKit extension.
require 'xcodeproj'

bundle  = ENV.fetch('BUNDLE_ID')
team    = ENV['TEAM_ID'].to_s
version = ENV.fetch('APP_VERSION', '1.0.0')
build   = ENV.fetch('BUILD_NUMBER', '1')
deploy  = '16.0'

proj = Xcodeproj::Project.open('ios/App/App.xcodeproj')
app = proj.targets.find { |t| t.name == 'App' } or abort 'App target not found'
app_group = proj.main_group.children.find { |g| g.respond_to?(:path) && g.path == 'App' } || proj.main_group['App'] or abort 'App group not found'

# ---- app sources
%w[MainViewController.swift SignalNativePlugin.swift AppDelegatePush.swift PSExtras.swift GoldActivity.swift SceneDelegateSpotlight.swift].each do |f|
  next unless File.exist?("ios/App/App/#{f}")
  next if app_group.files.any? { |r| r.path == f }
  app.add_file_references([app_group.new_reference(f)])
end
app_group.new_reference('App.entitlements') unless app_group.files.any? { |r| r.path == 'App.entitlements' }
# privacy manifest: must be a bundle resource of the app target
if File.exist?('ios/App/App/PrivacyInfo.xcprivacy') && app_group.files.none? { |r| r.path == 'PrivacyInfo.xcprivacy' }
  app.add_resources([app_group.new_reference('PrivacyInfo.xcprivacy')])
end

def common(s, team, version, build, deploy)
  s['MARKETING_VERSION'] = version
  s['CURRENT_PROJECT_VERSION'] = build
  s['IPHONEOS_DEPLOYMENT_TARGET'] = deploy
  s['TARGETED_DEVICE_FAMILY'] = '1'
  s['CODE_SIGN_STYLE'] = 'Automatic'
  s['DEVELOPMENT_TEAM'] = team unless team.empty?
  s['SWIFT_VERSION'] ||= '5.0'
end
app.build_configurations.each do |c|
  s = c.build_settings
  common(s, team, version, build, deploy)
  s['PRODUCT_BUNDLE_IDENTIFIER'] = bundle
  s['CODE_SIGN_ENTITLEMENTS'] = 'App/App.entitlements'
  s['ASSETCATALOG_COMPILER_APPICON_NAME'] = 'AppIcon'
  s['INFOPLIST_KEY_CFBundleDisplayName'] = 'Project Signal'
end

# ---- widget extension
widget = proj.new_target(:app_extension, 'SignalWidgets', :ios, deploy, nil, :swift)
wg = proj.main_group.new_group('SignalWidgets', 'SignalWidgets')
widget.add_file_references([wg.new_reference('SignalWidgets.swift'), wg.new_reference('GoldActivity.swift')])
wg.new_reference('Info.plist'); wg.new_reference('SignalWidgets.entitlements')
widget.add_resources(%w[decrypt-widget.json onthisday.json PrivacyInfo.xcprivacy].map { |f| wg.new_reference(f) })
widget.add_system_frameworks(%w[WidgetKit SwiftUI])
widget.build_configurations.each do |c|
  s = c.build_settings
  common(s, team, version, build, deploy)
  s['PRODUCT_BUNDLE_IDENTIFIER'] = "#{bundle}.widgets"
  s['PRODUCT_NAME'] = '$(TARGET_NAME)'
  s['INFOPLIST_FILE'] = 'SignalWidgets/Info.plist'
  s['GENERATE_INFOPLIST_FILE'] = 'YES'
  s['INFOPLIST_KEY_CFBundleDisplayName'] = 'Project Signal'
  s['INFOPLIST_KEY_NSHumanReadableCopyright'] = ''
  s['CODE_SIGN_ENTITLEMENTS'] = 'SignalWidgets/SignalWidgets.entitlements'
  s['SKIP_INSTALL'] = 'YES'
  s['APPLICATION_EXTENSION_API_ONLY'] = 'YES'
  s['LD_RUNPATH_SEARCH_PATHS'] = ['$(inherited)', '@executable_path/Frameworks', '@executable_path/../../Frameworks']
  s['SWIFT_EMIT_LOC_STRINGS'] = 'YES'
end

# embed the extension in the app
app.add_dependency(widget)
embed = app.copy_files_build_phases.find { |p| p.symbol_dst_subfolder_spec == :plug_ins } ||
        app.new_copy_files_build_phase('Embed Foundation Extensions').tap { |p| p.symbol_dst_subfolder_spec = :plug_ins }
bf = embed.add_file_reference(widget.product_reference, true)
bf.settings = { 'ATTRIBUTES' => ['RemoveHeadersOnCopy'] }

proj.save
puts "patched: App + SignalWidgets (#{bundle}, team #{team.empty? ? 'none' : team})"
