module.exports = ({ config }) => {
  if (process.env.ASTA_TESTFLIGHT !== "1") return config;
  return {
    ...config,
    slug: "asta-hvalpetraening-demo",
    owner: "madspeterthorsen",
    extra: {
      ...config.extra,
      eas: { projectId: "73746d9d-b18c-48e9-a35b-8040c8b9d203" },
    },
    name: "Asta",
    ios: {
      ...config.ios,
      appleTeamId: "BVC39Q5T7P",
      supportsTablet: false,
      icon: "./assets/brand/asta-ios.png",
      buildNumber: "4",
      infoPlist: {
        ...config.ios.infoPlist,
        ITSAppUsesNonExemptEncryption: false,
        NSLocalNetworkUsageDescription:
          "Forbind Spørg Asta med testserveren på din Mac via samme private netværk.",
        NSAppTransportSecurity: {
          NSAllowsArbitraryLoads: false,
          NSAllowsLocalNetworking: true,
        },
      },
    },
  };
};

const nativeConfig = module.exports;
module.exports = options => {
  const config = nativeConfig(options);
  return process.env.ASTA_PAGES === '1' ? {
    ...config,
    experiments: {...config.experiments, baseUrl: '/asta'}
  } : config;
};
