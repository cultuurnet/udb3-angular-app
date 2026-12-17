'use strict';

/**
 * @ngdoc service
 * @name udbApp.udbHttpInterceptor
 * @description
 * # udbHttpInterceptor
 * Factory in the udbApp.
 */
angular
  .module('udbApp')
  .factory('udbHttpInterceptor', httpInterceptor);

/* @ngInject */
function httpInterceptor($q, $location, $window, appConfig, $translate) {
  var language = $translate.use();

  var login = function (status) {
    // In an iframe, let the parent window handle login instead of redirecting to the JWT provider.
    if ($window !== $window.parent) {
      $window.parent.postMessage({source: 'UDB', type: 'HTTP_ERROR_CODE', code: status}, '*');
      return;
    }

    var currentLocation = $location.absUrl(),
      authUrl = appConfig.authUrl + 'connect';

    authUrl += '?destination=' + currentLocation + '&lang=' + language;
    $window.location.href = authUrl;
  };

  return {
    'responseError': function (rejection) {
      var currentPath = $location.path();
      if (currentPath === '/' || currentPath === '/about') {
        return $q.reject(rejection);
      }

      if (rejection.status === 403 && (rejection.data && rejection.data.title === 'Label not allowed')) {
        return $q.reject(rejection);
      }

      // Check if the request got rejected because of authorization and redirect
      if (rejection.status === 401) {
        login(401);
      }

      // Maybe the user is
      if (rejection.status === 403) {
        login(403);
      }

      return $q.reject(rejection);
    }
  };
}
httpInterceptor.$inject = ['$q', '$location', '$window', 'appConfig', '$translate'];
