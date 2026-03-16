const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const CopyWebpackPlugin = require("copy-webpack-plugin");
const TerserPlugin = require("terser-webpack-plugin");
const CssMinimizerPlugin = require("css-minimizer-webpack-plugin");

module.exports = (env = {}) => {
  const isProd = !!env.production;

  return {
    mode: isProd ? "production" : "development",
    devtool: isProd ? false : "inline-source-map",

    entry: {
      main: "./src/js/main.js",
    },

    output: {
      path: path.resolve(__dirname, "dist"),
      filename: isProd ? "js/[name].[contenthash:8].js" : "js/[name].js",
      publicPath: "/",
      clean: true,
    },

    resolve: {
      extensions: [".js"],
      alias: {
        "@": path.resolve(__dirname, "src"),
      },
    },

    module: {
      rules: [

        {
          test: /\.js$/,
          exclude: /node_modules/,
          use: "babel-loader",
        },

        {
          test: /\.hbs$/,
          use: [
            {
              loader: "handlebars-loader",
              options: {
                helperDirs: [path.resolve(__dirname, "src/js/hbs-helpers")],
                precompileOptions: {
                  knownHelpersOnly: false,
                },
              },
            },
          ],
        },

        {
          test: /\.scss$/,
          use: [
            isProd ? MiniCssExtractPlugin.loader : "style-loader",
            {
              loader: "css-loader",
              options: {
                url: false,
              },
            },
            {
              loader: "sass-loader",
              options: {
                api: "modern",
                sassOptions: {
                  quietDeps: true,
                },
              },
            },
          ],
        },

        {
          test: /\.(png|jpe?g|gif|svg|webp|woff2?|ttf|eot)$/i,
          type: "asset/resource",
          generator: {
            filename: "assets/[name][ext]",
          },
        },
      ],
    },

    plugins: [
      new HtmlWebpackPlugin({
        template: "./src/index.html",
        filename: "index.html",
      }),
      new MiniCssExtractPlugin({
        filename: isProd ? "css/[name].[contenthash:8].css" : "css/[name].css",
      }),
      new CopyWebpackPlugin({
        patterns: [
          {
            from: path.resolve(__dirname, "src/assets"),
            to: path.resolve(__dirname, "dist/assets"),
            noErrorOnMissing: true,
          },
        ],
      }),
    ],

    devServer: {
      static: {
        directory: path.resolve(__dirname, "dist"),
      },
      client: {
        overlay: {
          errors: true,
          warnings: false,
        },
      },
      port: 3000,
      hot: true,
      open: true,
      historyApiFallback: true,
    },

    optimization: {
      minimizer: isProd
        ? [
            new TerserPlugin({ extractComments: false }),
            new CssMinimizerPlugin(),
          ]
        : [],
      splitChunks: {
        chunks: "all",
      },
    },
  };
};
