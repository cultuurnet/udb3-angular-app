'use strict';

var bootstrapAppConfig = angular.injector(['config']).get('appConfig');
var runningInIframe = window !== window.parent;

if (!runningInIframe && bootstrapAppConfig.redirectToVueWhenNotInIframe) {
  // Redirect to the new UiTdatabank with the same path before Angular starts,
  // so no auth check (and no old JWT login redirect) can run when the app is not running in an iframe.
  window.location.replace(
    bootstrapAppConfig.baseUrlVueApp + window.location.pathname + window.location.search + window.location.hash
  );
} else {
  deferredBootstrapper.bootstrap({
    element: document.body,
    module: 'udbApp',
    injectorModules: ['config', 'udb.uitpas'],
    moduleResolves: [
      {
        module: 'udb.uitpas',
        resolve: {
          'ExternalUitpasLabels': [
            '$http', 'appConfig', '$q',
            function ($http, appConfig, $q) {
              var uitpasUrl = _.get(appConfig, 'uitpasUrl');

              if (!uitpasUrl) {
                return $q.resolve(undefined);
              }

              return $http
                .get(uitpasUrl + 'labels')
                .catch(function () {
                  return $q.resolve(undefined);
                });
            }
          ]
        }
      }
    ],
    bootstrapConfig: {
      strictDi: true
    }
  });
}