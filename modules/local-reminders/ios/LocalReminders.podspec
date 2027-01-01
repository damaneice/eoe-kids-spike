Pod::Spec.new do |s|
  s.name           = 'LocalReminders'
  s.version        = '1.0.0'
  s.summary        = 'Reminders set and shown by the phone itself'
  s.license        = 'UNLICENSED'
  s.author         = 'Mealtime Bear'
  s.homepage       = 'https://docs.expo.dev/modules/'
  s.platforms      = { :ios => '16.4' }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files = '**/*.swift'
end
