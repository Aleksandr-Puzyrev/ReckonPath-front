Pod::Spec.new do |s|
  s.name = 'MediaPlaybackState'
  s.version = '1.0.0'
  s.summary = 'System playback state for Reckon Path music.'
  s.description = s.summary
  s.license = { :type => 'Proprietary' }
  s.author = 'Reckon Path'
  s.homepage = 'https://reckonpath.com'
  s.platform = :ios, '16.4'
  s.swift_version = '5.9'
  s.source = { :path => '.' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files = '*.swift'
end
