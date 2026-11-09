/**
 * Melengkapi app.json. `google-services.json` di-.gitignore, jadi saat build di EAS
 * file itu diambil dari EAS environment variable bertipe "file" bernama GOOGLE_SERVICES_JSON.
 * Di laptop, file lokal ./google-services.json yang dipakai.
 */
module.exports = ({ config }) => ({
  ...config,
  android: {
    ...config.android,
    googleServicesFile: process.env.GOOGLE_SERVICES_JSON ?? './google-services.json',
  },
});
