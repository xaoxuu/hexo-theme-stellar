/* global hexo */
"use strict";

const { formatConfigWarnings, isPlainObject, parseStellarConfig } = require("../../lib/config-schema");

module.exports = ctx => {
  const hasSiteThemeConfig = ctx.config.theme_config !== undefined;
  const source = hasSiteThemeConfig ? "_config.stellar.yml" : "themes/stellar/_config.yml";
  const themeConfig = hasSiteThemeConfig ? ctx.config.theme_config : {};
  ctx.stellar = ctx.stellar || {};
  const issues = [];
  ctx.stellar.config = parseStellarConfig({
    source,
    themeConfig,
    mode: "recover",
    onIssues: current => issues.push(...current)
  });
  // Stylus 读取 Hexo 已合并的配置，重新生成时也要同步预设和解析后的配色。
  const appearance = ctx.theme?.config?.appearance;
  if (isPlainObject(appearance)) {
    appearance.preset = ctx.stellar.config.appearance.preset;
    appearance.colors = { ...ctx.stellar.config.appearance.colors };
  }
  // Hexo 合并数组时会追加元素，侧栏渐变按配置替换。
  const leftbar = appearance?.backgrounds?.leftbar;
  if (leftbar) {
    const gradient = ctx.stellar.config.appearance.backgrounds.leftbar.gradient;
    leftbar.gradient = {
      light: [...gradient.light],
      dark: [...gradient.dark]
    };
  }
  const warning = formatConfigWarnings(issues);
  if (warning) ctx.log.warn(warning);
};
