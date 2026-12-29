import { rmSync } from 'node:fs';
import webpackPreprocessor from '@cypress/webpack-preprocessor';

module.exports = (
  on: Cypress.PluginEvents,
  config: Cypress.PluginConfigOptions,
) => {
  if (config.expose.coverage !== true) {
    return config;
  }

  // Start fresh once per run. The plugin then merges all headless specs.
  rmSync('.nyc_output/out.json', { force: true });
  config.expose.codeCoverage = { expectFrontendCoverageOnly: true };
  // eslint-disable-next-line @typescript-eslint/no-var-requires -- Load only for coverage runs.
  require('@cypress/code-coverage/task')(on, config);

  // The helpers run in the spec frame, not in the static Ionic demo pages.
  on(
    'file:preprocessor',
    webpackPreprocessor({
      webpackOptions: {
        mode: 'development',
        resolve: { tsconfig: true, extensions: ['.ts', '...'] },
        module: {
          rules: [
            {
              test: /\.ts$/,
              exclude: /node_modules/,
              loader: 'babel-loader',
              options: {
                presets: ['@babel/preset-typescript'],
                plugins: [['istanbul', { include: ['src/**/*.ts'] }]],
              },
            },
          ],
        },
      },
    }),
  );

  return config;
};
