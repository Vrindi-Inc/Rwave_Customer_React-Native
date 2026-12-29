const { AndroidConfig, withAndroidManifest } = require('expo/config-plugins');

/**
 * Android release builds block http addresses. This allows http only while the API address
 * in .env starts with http://, for testing. With an https address it is blocked again.
 */
module.exports = function withHttpApi(config) {
  return withAndroidManifest(config, (result) => {
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(result.modResults);
    const isHttp = (process.env.EXPO_PUBLIC_API_SERVICE_BASE_URL ?? '').startsWith('http://');

    if (isHttp) app.$['android:usesCleartextTraffic'] = 'true';
    else delete app.$['android:usesCleartextTraffic'];
    return result;
  });
};
