/**
 * Jest module resolver.
 *
 * Reanimated and Worklets ship a resolver that picks their JavaScript
 * implementation where the native one needs the UI runtime, so screens with
 * entrance animations render under test. With Worklets loadable, Gesture
 * Handler then tries to install its UI-runtime bindings, which only exist on
 * a device: it gets the no-op the package itself uses on web.
 */

const reanimatedResolver = require("react-native-reanimated/jest/resolver");

module.exports = (request, options) => {
  if (
    request.endsWith("/installUIRuntimeBindings") &&
    options.basedir.includes("react-native-gesture-handler")
  ) {
    return options.defaultResolver(`${request}.web`, options);
  }
  return reanimatedResolver(request, options);
};
