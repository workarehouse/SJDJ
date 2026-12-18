// vite.config.ts
import { fileURLToPath, URL } from "node:url";
import { defineConfig, loadEnv } from "file:///D:/%E5%85%AC%E5%8F%B8%E9%A1%B9%E7%9B%AE/%E4%BA%8B%E4%BB%B6%E7%99%BB%E8%AE%B0/node_modules/.pnpm/vite@5.4.21_@types+node@20.19.25_terser@5.44.1/node_modules/vite/dist/node/index.js";
import vue from "file:///D:/%E5%85%AC%E5%8F%B8%E9%A1%B9%E7%9B%AE/%E4%BA%8B%E4%BB%B6%E7%99%BB%E8%AE%B0/node_modules/.pnpm/@vitejs+plugin-vue@5.2.4_vi_cac7eff7af6eade7cf8b0a39e3b9e62c/node_modules/@vitejs/plugin-vue/dist/index.mjs";
import Components from "file:///D:/%E5%85%AC%E5%8F%B8%E9%A1%B9%E7%9B%AE/%E4%BA%8B%E4%BB%B6%E7%99%BB%E8%AE%B0/node_modules/.pnpm/unplugin-vue-components@0.2_8c218ee3481aff3515704a9ff084664c/node_modules/unplugin-vue-components/dist/vite.js";
import { PrimeVueResolver } from "file:///D:/%E5%85%AC%E5%8F%B8%E9%A1%B9%E7%9B%AE/%E4%BA%8B%E4%BB%B6%E7%99%BB%E8%AE%B0/node_modules/.pnpm/@primevue+auto-import-resolver@4.4.1/node_modules/@primevue/auto-import-resolver/index.mjs";
import legacy from "file:///D:/%E5%85%AC%E5%8F%B8%E9%A1%B9%E7%9B%AE/%E4%BA%8B%E4%BB%B6%E7%99%BB%E8%AE%B0/node_modules/.pnpm/@vitejs+plugin-legacy@5.4.3_7871b6c4c61a219b6b86041f1b98a86f/node_modules/@vitejs/plugin-legacy/dist/index.mjs";
import AutoImport from "file:///D:/%E5%85%AC%E5%8F%B8%E9%A1%B9%E7%9B%AE/%E4%BA%8B%E4%BB%B6%E7%99%BB%E8%AE%B0/node_modules/.pnpm/unplugin-auto-import@0.18.6_5d35f214a3adf4464653f85f89995e42/node_modules/unplugin-auto-import/dist/vite.js";
import { HeadlessUiResolver } from "file:///D:/%E5%85%AC%E5%8F%B8%E9%A1%B9%E7%9B%AE/%E4%BA%8B%E4%BB%B6%E7%99%BB%E8%AE%B0/node_modules/.pnpm/unplugin-vue-components@0.2_8c218ee3481aff3515704a9ff084664c/node_modules/unplugin-vue-components/dist/resolvers.js";
import VueRouter from "file:///D:/%E5%85%AC%E5%8F%B8%E9%A1%B9%E7%9B%AE/%E4%BA%8B%E4%BB%B6%E7%99%BB%E8%AE%B0/node_modules/.pnpm/unplugin-vue-router@0.10.9__b15636d5fb6adffe4b18850d49a74949/node_modules/unplugin-vue-router/dist/vite.js";
import { VueRouterAutoImports } from "file:///D:/%E5%85%AC%E5%8F%B8%E9%A1%B9%E7%9B%AE/%E4%BA%8B%E4%BB%B6%E7%99%BB%E8%AE%B0/node_modules/.pnpm/unplugin-vue-router@0.10.9__b15636d5fb6adffe4b18850d49a74949/node_modules/unplugin-vue-router/dist/index.js";
import ViteRestart from "file:///D:/%E5%85%AC%E5%8F%B8%E9%A1%B9%E7%9B%AE/%E4%BA%8B%E4%BB%B6%E7%99%BB%E8%AE%B0/node_modules/.pnpm/vite-plugin-restart@0.4.2_v_2bf73751fdf5945853c2ba2b9ca98ce2/node_modules/vite-plugin-restart/dist/index.js";
import { ClientSideLayout } from "file:///D:/%E5%85%AC%E5%8F%B8%E9%A1%B9%E7%9B%AE/%E4%BA%8B%E4%BB%B6%E7%99%BB%E8%AE%B0/node_modules/.pnpm/vite-plugin-vue-layouts@0.1_69716a1cc01b4323e57f33010330ee21/node_modules/vite-plugin-vue-layouts/dist/index.mjs";
import { webUpdateNotice } from "file:///D:/%E5%85%AC%E5%8F%B8%E9%A1%B9%E7%9B%AE/%E4%BA%8B%E4%BB%B6%E7%99%BB%E8%AE%B0/node_modules/.pnpm/@plugin-web-update-notifica_c9af1e6a86753bff137cd4ff846891e7/node_modules/@plugin-web-update-notification/vite/dist/index.js";
import { ElementPlusResolver } from "file:///D:/%E5%85%AC%E5%8F%B8%E9%A1%B9%E7%9B%AE/%E4%BA%8B%E4%BB%B6%E7%99%BB%E8%AE%B0/node_modules/.pnpm/unplugin-vue-components@0.2_8c218ee3481aff3515704a9ff084664c/node_modules/unplugin-vue-components/dist/resolvers.js";

// src/utils/Resolver.ts
var Resolver_default = (resolverName, resolverPath) => {
  return (name) => {
    if (name !== resolverName) return;
    return {
      name: "default",
      from: resolverPath
    };
  };
};

// vite.config.ts
var __vite_injected_original_import_meta_url = "file:///D:/%E5%85%AC%E5%8F%B8%E9%A1%B9%E7%9B%AE/%E4%BA%8B%E4%BB%B6%E7%99%BB%E8%AE%B0/vite.config.ts";
var vite_config_default = defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd());
  return {
    base: env.VITE_BASE,
    plugins: [
      VueRouter({ dts: "types/typed-router.d.ts" }),
      vue(),
      ClientSideLayout({ defaultLayout: "Default" }),
      ViteRestart({ restart: ["*.config.[jt]s"] }),
      legacy({ targets: ["defaults", "not IE 11"] }),
      webUpdateNotice({ versionType: "build_timestamp", logVersion: true }),
      /**自动vue引入 */
      AutoImport({
        dts: "types/auto-imports.d.ts",
        resolvers: [ElementPlusResolver(), Resolver_default("http", "@/utils/http")],
        imports: [
          "vue",
          "pinia",
          VueRouterAutoImports,
          {
            "@/hooks/useApi": ["useApi"],
            "@/store": ["useStore"]
          }
        ]
      }),
      /**自动引入组件 */
      Components({ dts: "types/components.d.ts", resolvers: [PrimeVueResolver(), HeadlessUiResolver(), ElementPlusResolver()] })
      //打包文件压缩zip
      // zipPack({ outDir: 'dist' })
    ],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", __vite_injected_original_import_meta_url))
      }
    },
    /**跨域 */
    server: {
      hmr: true,
      host: "localhost",
      proxy: {
        "/_api": {
          target: env.VITE_API_BASE_URL,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/_api/, "")
        }
      }
    }
  };
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiLCAic3JjL3V0aWxzL1Jlc29sdmVyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiRDpcXFxcXHU1MTZDXHU1M0Y4XHU5ODc5XHU3NkVFXFxcXFx1NEU4Qlx1NEVGNlx1NzY3Qlx1OEJCMFwiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiRDpcXFxcXHU1MTZDXHU1M0Y4XHU5ODc5XHU3NkVFXFxcXFx1NEU4Qlx1NEVGNlx1NzY3Qlx1OEJCMFxcXFx2aXRlLmNvbmZpZy50c1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vRDovJUU1JTg1JUFDJUU1JThGJUI4JUU5JUExJUI5JUU3JTlCJUFFLyVFNCVCQSU4QiVFNCVCQiVCNiVFNyU5OSVCQiVFOCVBRSVCMC92aXRlLmNvbmZpZy50c1wiO2ltcG9ydCB7IGZpbGVVUkxUb1BhdGgsIFVSTCB9IGZyb20gJ25vZGU6dXJsJ1xuaW1wb3J0IHsgZGVmaW5lQ29uZmlnLCBsb2FkRW52IH0gZnJvbSAndml0ZSdcbmltcG9ydCB2dWUgZnJvbSAnQHZpdGVqcy9wbHVnaW4tdnVlJ1xuaW1wb3J0IENvbXBvbmVudHMgZnJvbSAndW5wbHVnaW4tdnVlLWNvbXBvbmVudHMvdml0ZSdcbmltcG9ydCB7IFByaW1lVnVlUmVzb2x2ZXIgfSBmcm9tICdAcHJpbWV2dWUvYXV0by1pbXBvcnQtcmVzb2x2ZXInXG5pbXBvcnQgbGVnYWN5IGZyb20gJ0B2aXRlanMvcGx1Z2luLWxlZ2FjeSdcbmltcG9ydCBBdXRvSW1wb3J0IGZyb20gJ3VucGx1Z2luLWF1dG8taW1wb3J0L3ZpdGUnXG5pbXBvcnQgeyBIZWFkbGVzc1VpUmVzb2x2ZXIgfSBmcm9tICd1bnBsdWdpbi12dWUtY29tcG9uZW50cy9yZXNvbHZlcnMnXG5pbXBvcnQgVnVlUm91dGVyIGZyb20gJ3VucGx1Z2luLXZ1ZS1yb3V0ZXIvdml0ZSdcbmltcG9ydCB7IFZ1ZVJvdXRlckF1dG9JbXBvcnRzIH0gZnJvbSAndW5wbHVnaW4tdnVlLXJvdXRlcidcbmltcG9ydCBWaXRlUmVzdGFydCBmcm9tICd2aXRlLXBsdWdpbi1yZXN0YXJ0J1xuaW1wb3J0IHsgQ2xpZW50U2lkZUxheW91dCB9IGZyb20gJ3ZpdGUtcGx1Z2luLXZ1ZS1sYXlvdXRzJ1xuaW1wb3J0IHsgd2ViVXBkYXRlTm90aWNlIH0gZnJvbSAnQHBsdWdpbi13ZWItdXBkYXRlLW5vdGlmaWNhdGlvbi92aXRlJ1xuaW1wb3J0IHsgRWxlbWVudFBsdXNSZXNvbHZlciB9IGZyb20gJ3VucGx1Z2luLXZ1ZS1jb21wb25lbnRzL3Jlc29sdmVycydcbmltcG9ydCBSZXNvbHZlciBmcm9tICcuL3NyYy91dGlscy9SZXNvbHZlcidcbmltcG9ydCB6aXBQYWNrIGZyb20gJ3ZpdGUtcGx1Z2luLXppcC1wYWNrJ1xuXG5leHBvcnQgZGVmYXVsdCBkZWZpbmVDb25maWcoKHsgbW9kZSB9KSA9PiB7XG4gICAgLy8gXHU1MkEwXHU4RjdEXHU3M0FGXHU1ODgzXHU1M0Q4XHU5MUNGXG4gICAgY29uc3QgZW52ID0gbG9hZEVudihtb2RlLCBwcm9jZXNzLmN3ZCgpKVxuICAgIHJldHVybiB7XG4gICAgICAgIGJhc2U6IGVudi5WSVRFX0JBU0UsXG4gICAgICAgIHBsdWdpbnM6IFtcbiAgICAgICAgICAgIFZ1ZVJvdXRlcih7IGR0czogJ3R5cGVzL3R5cGVkLXJvdXRlci5kLnRzJyB9KSAvKiogXHU2NTg3XHU0RUY2XHU4REVGXHU3NTMxICovLFxuICAgICAgICAgICAgdnVlKCksXG4gICAgICAgICAgICBDbGllbnRTaWRlTGF5b3V0KHsgZGVmYXVsdExheW91dDogJ0RlZmF1bHQnIH0pIC8qKlx1NUUwM1x1NUM0MCAqLyxcbiAgICAgICAgICAgIFZpdGVSZXN0YXJ0KHsgcmVzdGFydDogWycqLmNvbmZpZy5banRdcyddIH0pIC8qKlx1NzBFRFx1NTJBMFx1OEY3RFx1OTE0RFx1N0Y2RVx1NjU4N1x1NEVGNiovLFxuICAgICAgICAgICAgbGVnYWN5KHsgdGFyZ2V0czogWydkZWZhdWx0cycsICdub3QgSUUgMTEnXSB9KSAvKipcdTUxN0NcdTVCQjlcdTY1RTdcdTZENEZcdTg5QzhcdTU2NjgsXHU0RjdGXHU3NTI4XHU0RjFBXHU1RjcxXHU1NENEXHU2MjUzXHU1MzA1XHU5MDFGXHU1RUE2Ki8sXG4gICAgICAgICAgICB3ZWJVcGRhdGVOb3RpY2UoeyB2ZXJzaW9uVHlwZTogJ2J1aWxkX3RpbWVzdGFtcCcsIGxvZ1ZlcnNpb246IHRydWUgfSkgLyoqXHU3MjQ4XHU2NzJDXHU2NkY0XHU2NUIwXHU2M0QwXHU3OTNBICovLFxuXG4gICAgICAgICAgICAvKipcdTgxRUFcdTUyQTh2dWVcdTVGMTVcdTUxNjUgKi9cbiAgICAgICAgICAgIEF1dG9JbXBvcnQoe1xuICAgICAgICAgICAgICAgIGR0czogJ3R5cGVzL2F1dG8taW1wb3J0cy5kLnRzJyxcbiAgICAgICAgICAgICAgICByZXNvbHZlcnM6IFtFbGVtZW50UGx1c1Jlc29sdmVyKCksIFJlc29sdmVyKCdodHRwJywgJ0AvdXRpbHMvaHR0cCcpXSxcbiAgICAgICAgICAgICAgICBpbXBvcnRzOiBbXG4gICAgICAgICAgICAgICAgICAgICd2dWUnLFxuICAgICAgICAgICAgICAgICAgICAncGluaWEnLFxuICAgICAgICAgICAgICAgICAgICBWdWVSb3V0ZXJBdXRvSW1wb3J0cyxcbiAgICAgICAgICAgICAgICAgICAge1xuICAgICAgICAgICAgICAgICAgICAgICAgJ0AvaG9va3MvdXNlQXBpJzogWyd1c2VBcGknXSxcbiAgICAgICAgICAgICAgICAgICAgICAgICdAL3N0b3JlJzogWyd1c2VTdG9yZSddXG4gICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBdXG4gICAgICAgICAgICB9KSxcblxuICAgICAgICAgICAgLyoqXHU4MUVBXHU1MkE4XHU1RjE1XHU1MTY1XHU3RUM0XHU0RUY2ICovXG4gICAgICAgICAgICBDb21wb25lbnRzKHsgZHRzOiAndHlwZXMvY29tcG9uZW50cy5kLnRzJywgcmVzb2x2ZXJzOiBbUHJpbWVWdWVSZXNvbHZlcigpLCBIZWFkbGVzc1VpUmVzb2x2ZXIoKSwgRWxlbWVudFBsdXNSZXNvbHZlcigpXSB9KSxcblxuICAgICAgICAgICAgLy9cdTYyNTNcdTUzMDVcdTY1ODdcdTRFRjZcdTUzOEJcdTdGMjl6aXBcbiAgICAgICAgICAgIC8vIHppcFBhY2soeyBvdXREaXI6ICdkaXN0JyB9KVxuICAgICAgICBdLFxuICAgICAgICByZXNvbHZlOiB7XG4gICAgICAgICAgICBhbGlhczoge1xuICAgICAgICAgICAgICAgICdAJzogZmlsZVVSTFRvUGF0aChuZXcgVVJMKCcuL3NyYycsIGltcG9ydC5tZXRhLnVybCkpXG4gICAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIC8qKlx1OERFOFx1NTdERiAqL1xuICAgICAgICBzZXJ2ZXI6IHtcbiAgICAgICAgICAgIGhtcjogdHJ1ZSxcbiAgICAgICAgICAgIGhvc3Q6ICdsb2NhbGhvc3QnLFxuICAgICAgICAgICAgcHJveHk6IHtcbiAgICAgICAgICAgICAgICAnL19hcGknOiB7XG4gICAgICAgICAgICAgICAgICAgIHRhcmdldDogZW52LlZJVEVfQVBJX0JBU0VfVVJMLFxuICAgICAgICAgICAgICAgICAgICBjaGFuZ2VPcmlnaW46IHRydWUsXG4gICAgICAgICAgICAgICAgICAgIHJld3JpdGU6IChwYXRoKSA9PiBwYXRoLnJlcGxhY2UoL15cXC9fYXBpLywgJycpXG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICB9XG4gICAgfVxufSlcbiIsICJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiRDpcXFxcXHU1MTZDXHU1M0Y4XHU5ODc5XHU3NkVFXFxcXFx1NEU4Qlx1NEVGNlx1NzY3Qlx1OEJCMFxcXFxzcmNcXFxcdXRpbHNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIkQ6XFxcXFx1NTE2Q1x1NTNGOFx1OTg3OVx1NzZFRVxcXFxcdTRFOEJcdTRFRjZcdTc2N0JcdThCQjBcXFxcc3JjXFxcXHV0aWxzXFxcXFJlc29sdmVyLnRzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9EOi8lRTUlODUlQUMlRTUlOEYlQjglRTklQTElQjklRTclOUIlQUUvJUU0JUJBJThCJUU0JUJCJUI2JUU3JTk5JUJCJUU4JUFFJUIwL3NyYy91dGlscy9SZXNvbHZlci50c1wiOy8vIFx1ODFFQVx1NUI5QVx1NEU0OVx1ODlFM1x1Njc5MFx1NTY2OFx1NURFNVx1NTM4Mlx1NTFGRFx1NjU3MFxuLy8gcmVzb2x2ZXJOYW1lOiBcdTg5RTNcdTY3OTBcdTU2NjhcdTU0MERcdTc5RjBcbi8vIHJlc29sdmVyUGF0aDogXHU4OUUzXHU2NzkwXHU1NjY4XHU4REVGXHU1Rjg0XG5leHBvcnQgZGVmYXVsdCAocmVzb2x2ZXJOYW1lOiBzdHJpbmcsIHJlc29sdmVyUGF0aDogc3RyaW5nKSA9PiB7XG4gICAgcmV0dXJuIChuYW1lOiBzdHJpbmcpID0+IHtcbiAgICAgICAgaWYgKG5hbWUgIT09IHJlc29sdmVyTmFtZSkgcmV0dXJuXG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgICBuYW1lOiAnZGVmYXVsdCcsXG4gICAgICAgICAgICBmcm9tOiByZXNvbHZlclBhdGhcbiAgICAgICAgfVxuICAgIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7QUFBNFIsU0FBUyxlQUFlLFdBQVc7QUFDL1QsU0FBUyxjQUFjLGVBQWU7QUFDdEMsT0FBTyxTQUFTO0FBQ2hCLE9BQU8sZ0JBQWdCO0FBQ3ZCLFNBQVMsd0JBQXdCO0FBQ2pDLE9BQU8sWUFBWTtBQUNuQixPQUFPLGdCQUFnQjtBQUN2QixTQUFTLDBCQUEwQjtBQUNuQyxPQUFPLGVBQWU7QUFDdEIsU0FBUyw0QkFBNEI7QUFDckMsT0FBTyxpQkFBaUI7QUFDeEIsU0FBUyx3QkFBd0I7QUFDakMsU0FBUyx1QkFBdUI7QUFDaEMsU0FBUywyQkFBMkI7OztBQ1ZwQyxJQUFPLG1CQUFRLENBQUMsY0FBc0IsaUJBQXlCO0FBQzNELFNBQU8sQ0FBQyxTQUFpQjtBQUNyQixRQUFJLFNBQVMsYUFBYztBQUMzQixXQUFPO0FBQUEsTUFDSCxNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsSUFDVjtBQUFBLEVBQ0o7QUFDSjs7O0FEWHFJLElBQU0sMkNBQTJDO0FBaUJ0TCxJQUFPLHNCQUFRLGFBQWEsQ0FBQyxFQUFFLEtBQUssTUFBTTtBQUV0QyxRQUFNLE1BQU0sUUFBUSxNQUFNLFFBQVEsSUFBSSxDQUFDO0FBQ3ZDLFNBQU87QUFBQSxJQUNILE1BQU0sSUFBSTtBQUFBLElBQ1YsU0FBUztBQUFBLE1BQ0wsVUFBVSxFQUFFLEtBQUssMEJBQTBCLENBQUM7QUFBQSxNQUM1QyxJQUFJO0FBQUEsTUFDSixpQkFBaUIsRUFBRSxlQUFlLFVBQVUsQ0FBQztBQUFBLE1BQzdDLFlBQVksRUFBRSxTQUFTLENBQUMsZ0JBQWdCLEVBQUUsQ0FBQztBQUFBLE1BQzNDLE9BQU8sRUFBRSxTQUFTLENBQUMsWUFBWSxXQUFXLEVBQUUsQ0FBQztBQUFBLE1BQzdDLGdCQUFnQixFQUFFLGFBQWEsbUJBQW1CLFlBQVksS0FBSyxDQUFDO0FBQUE7QUFBQSxNQUdwRSxXQUFXO0FBQUEsUUFDUCxLQUFLO0FBQUEsUUFDTCxXQUFXLENBQUMsb0JBQW9CLEdBQUcsaUJBQVMsUUFBUSxjQUFjLENBQUM7QUFBQSxRQUNuRSxTQUFTO0FBQUEsVUFDTDtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsVUFDQTtBQUFBLFlBQ0ksa0JBQWtCLENBQUMsUUFBUTtBQUFBLFlBQzNCLFdBQVcsQ0FBQyxVQUFVO0FBQUEsVUFDMUI7QUFBQSxRQUNKO0FBQUEsTUFDSixDQUFDO0FBQUE7QUFBQSxNQUdELFdBQVcsRUFBRSxLQUFLLHlCQUF5QixXQUFXLENBQUMsaUJBQWlCLEdBQUcsbUJBQW1CLEdBQUcsb0JBQW9CLENBQUMsRUFBRSxDQUFDO0FBQUE7QUFBQTtBQUFBLElBSTdIO0FBQUEsSUFDQSxTQUFTO0FBQUEsTUFDTCxPQUFPO0FBQUEsUUFDSCxLQUFLLGNBQWMsSUFBSSxJQUFJLFNBQVMsd0NBQWUsQ0FBQztBQUFBLE1BQ3hEO0FBQUEsSUFDSjtBQUFBO0FBQUEsSUFFQSxRQUFRO0FBQUEsTUFDSixLQUFLO0FBQUEsTUFDTCxNQUFNO0FBQUEsTUFDTixPQUFPO0FBQUEsUUFDSCxTQUFTO0FBQUEsVUFDTCxRQUFRLElBQUk7QUFBQSxVQUNaLGNBQWM7QUFBQSxVQUNkLFNBQVMsQ0FBQyxTQUFTLEtBQUssUUFBUSxXQUFXLEVBQUU7QUFBQSxRQUNqRDtBQUFBLE1BQ0o7QUFBQSxJQUNKO0FBQUEsRUFDSjtBQUNKLENBQUM7IiwKICAibmFtZXMiOiBbXQp9Cg==
