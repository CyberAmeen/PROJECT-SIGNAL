# Switch the generated Xcode project to manual App Store signing with this run's profiles (see asc_sign.py).
require 'xcodeproj'; require 'json'
names = JSON.parse(File.read('build/profiles.json'))
app = ENV.fetch('BUNDLE_ID')
proj = Xcodeproj::Project.open('native/ios/App/App.xcodeproj')
proj.targets.each do |t|
  ident = t.name == 'SignalWidgets' ? "#{app}.widgets" : (t.name == 'App' ? app : nil)
  next unless ident
  t.build_configurations.each do |c|
    s = c.build_settings
    s['CODE_SIGN_STYLE'] = 'Manual'
    s['CODE_SIGN_IDENTITY'] = 'Apple Distribution'
    s['CODE_SIGN_IDENTITY[sdk=iphoneos*]'] = 'Apple Distribution'
    s['PROVISIONING_PROFILE_SPECIFIER'] = names.fetch(ident)
    s['DEVELOPMENT_TEAM'] = ENV.fetch('TEAM_ID')
  end
  puts "manual signing: #{t.name} -> #{names.fetch(ident)}"
end
proj.save
# App Store profiles carry the production push environment
ent = 'native/ios/App/App/App.entitlements'
File.write(ent, File.read(ent).sub('<string>development</string>', '<string>production</string>'))
