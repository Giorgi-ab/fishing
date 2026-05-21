module.exports = ({ config }) => {
  const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY;
  const iosGoogleMapsApiKey = process.env.IOS_GOOGLE_MAPS_API_KEY ?? googleMapsApiKey;
  const androidGoogleMapsApiKey = process.env.ANDROID_GOOGLE_MAPS_API_KEY ?? googleMapsApiKey;

  return {
    ...config,
    ios: {
      ...config.ios,
      config: {
        ...config.ios?.config,
        ...(iosGoogleMapsApiKey ? { googleMapsApiKey: iosGoogleMapsApiKey } : {})
      }
    },
    android: {
      ...config.android,
      config: {
        ...config.android?.config,
        ...(androidGoogleMapsApiKey
          ? {
              googleMaps: {
                ...config.android?.config?.googleMaps,
                apiKey: androidGoogleMapsApiKey
              }
            }
          : {})
      }
    }
  };
};
