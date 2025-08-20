@echo off
"C:\\Program Files\\Java\\jdk-17\\bin\\java" ^
  --class-path ^
  "C:\\Users\\Kaushal\\.gradle\\caches\\modules-2\\files-2.1\\com.google.prefab\\cli\\2.1.0\\aa32fec809c44fa531f01dcfb739b5b3304d3050\\cli-2.1.0-all.jar" ^
  com.google.prefab.cli.AppKt ^
  --build-system ^
  cmake ^
  --platform ^
  android ^
  --abi ^
  arm64-v8a ^
  --os-version ^
  24 ^
  --stl ^
  c++_shared ^
  --ndk-version ^
  27 ^
  --output ^
  "C:\\Users\\Kaushal\\AppData\\Local\\Temp\\agp-prefab-staging5197831246384914693\\staged-cli-output" ^
  "C:\\Users\\Kaushal\\.gradle\\caches\\8.13\\transforms\\58528ba70683ae5926202b2716e6e08e\\transformed\\react-android-0.79.5-release\\prefab" ^
  "C:\\Users\\Kaushal\\.gradle\\caches\\8.13\\transforms\\a922bde391c4b030bdb00f0b4996f41a\\transformed\\fbjni-0.7.0\\prefab"
