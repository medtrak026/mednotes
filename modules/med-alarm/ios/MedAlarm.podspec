Pod::Spec.new do |s|
  s.name           = 'MedAlarm'
  s.version        = '1.0.0'
  s.summary        = 'AlarmKit alarms for MedNotes'
  s.author         = 'MedNotes'
  s.homepage       = 'https://expo.dev'
  s.license        = 'MIT'
  s.platforms      = { :ios => '15.1' }
  s.source         = { git: '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.weak_frameworks = 'AlarmKit'
  s.swift_version  = '5.9'
  s.source_files   = '**/*.{h,m,swift}'
end
