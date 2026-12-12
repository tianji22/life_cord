# 拾日 v1.0.0 · 第三方声明

第三方软件、规范和素材由其各自的权利人按原有条款许可。拾日的非商业条款不替代或缩减第三方许可证已经授予的权利。

## 运行与构建

- 网页使用浏览器内置的 HTML、CSS、JavaScript、IndexedDB 和 Web Crypto 等能力，不加载外部字体、脚本、分析或广告服务。字体通过系统字体栈选用，未附带字体文件。
- 源码运行与构建使用 [Node.js](https://github.com/nodejs/node/blob/main/LICENSE) 的内置模块。Windows 启动程序使用操作系统提供的 .NET Framework 类库和 Windows 功能，构建时调用本机 C# 编译器。上述运行时、浏览器和编译器均由使用者的环境提供，未打入发行包。
- 随附的 LICENSE 取自 [PolyForm Project 1.0.0 官方仓库](https://github.com/polyformproject/polyform-licenses/blob/1.0.0/PolyForm-Noncommercial-1.0.0.md)，正文未修改。许可文本本身的使用说明见[官方项目说明](https://github.com/polyformproject/polyform-licenses/blob/1.0.0/README.md)。

## 视觉素材

内置的三张 PNG 为本项目通过 ChatGPT 图像生成工具制作的海岸插画与两张封面合图。第二组封面以第一组合图作为风格参考。源代码仓库的 `assets/illustration-prompts.md` 保留了提示词。太阳标志、卡背、装饰线、界面图标、Windows 程序图标及动画通过生成式 AI 辅助编写的 SVG、绘图代码与 CSS 实现。

本版发布清单中未发现另行引入的第三方图库、图标包或配乐。上述记录说明已知来源，不构成对生成内容独创性或第三方权利的担保。作者可授权的部分见 COPYRIGHT.md。用户自行添加的素材不在发行包中。

## 测试依赖

以下清单按源代码仓库 `.test-tools/package-lock.json` 所锁定版本和各包声明的许可证整理，共 40 个包。直接依赖为 [jsdom](https://github.com/jsdom/jsdom) 和 [fake-indexeddb](https://github.com/dumbmatter/fakeIndexedDB)，其余为间接依赖。它们仅用于本地测试，源码仓库与 Windows 绿色包均不附带这些包的实现。点击包名可查看对应版本，实际许可、版权和通知以相应版本随附的文件及上游声明为准。若自行再分发依赖，请一并遵循其条款。

| 测试包 | 锁定版本 | 许可标识 |
| --- | --- | --- |
| [@asamuzakjp/css-color](https://www.npmjs.com/package/@asamuzakjp/css-color/v/3.2.0) | 3.2.0 | MIT |
| [@csstools/color-helpers](https://www.npmjs.com/package/@csstools/color-helpers/v/5.1.0) | 5.1.0 | MIT-0 |
| [@csstools/css-calc](https://www.npmjs.com/package/@csstools/css-calc/v/2.1.4) | 2.1.4 | MIT |
| [@csstools/css-color-parser](https://www.npmjs.com/package/@csstools/css-color-parser/v/3.1.0) | 3.1.0 | MIT |
| [@csstools/css-parser-algorithms](https://www.npmjs.com/package/@csstools/css-parser-algorithms/v/3.0.5) | 3.0.5 | MIT |
| [@csstools/css-tokenizer](https://www.npmjs.com/package/@csstools/css-tokenizer/v/3.0.4) | 3.0.4 | MIT |
| [agent-base](https://www.npmjs.com/package/agent-base/v/7.1.4) | 7.1.4 | MIT |
| [cssstyle](https://www.npmjs.com/package/cssstyle/v/4.6.0) | 4.6.0 | MIT |
| [data-urls](https://www.npmjs.com/package/data-urls/v/5.0.0) | 5.0.0 | MIT |
| [debug](https://www.npmjs.com/package/debug/v/4.4.3) | 4.4.3 | MIT |
| [decimal.js](https://www.npmjs.com/package/decimal.js/v/10.6.0) | 10.6.0 | MIT |
| [entities](https://www.npmjs.com/package/entities/v/6.0.1) | 6.0.1 | BSD-2-Clause |
| [fake-indexeddb](https://www.npmjs.com/package/fake-indexeddb/v/6.2.9) | 6.2.9 | Apache-2.0 |
| [html-encoding-sniffer](https://www.npmjs.com/package/html-encoding-sniffer/v/4.0.0) | 4.0.0 | MIT |
| [http-proxy-agent](https://www.npmjs.com/package/http-proxy-agent/v/7.0.2) | 7.0.2 | MIT |
| [https-proxy-agent](https://www.npmjs.com/package/https-proxy-agent/v/7.0.6) | 7.0.6 | MIT |
| [iconv-lite](https://www.npmjs.com/package/iconv-lite/v/0.6.3) | 0.6.3 | MIT |
| [is-potential-custom-element-name](https://www.npmjs.com/package/is-potential-custom-element-name/v/1.0.1) | 1.0.1 | MIT |
| [jsdom](https://www.npmjs.com/package/jsdom/v/26.1.0) | 26.1.0 | MIT |
| [lru-cache](https://www.npmjs.com/package/lru-cache/v/10.4.3) | 10.4.3 | ISC |
| [ms](https://www.npmjs.com/package/ms/v/2.1.3) | 2.1.3 | MIT |
| [nwsapi](https://www.npmjs.com/package/nwsapi/v/2.2.28) | 2.2.28 | MIT |
| [parse5](https://www.npmjs.com/package/parse5/v/7.3.0) | 7.3.0 | MIT |
| [punycode](https://www.npmjs.com/package/punycode/v/2.3.1) | 2.3.1 | MIT |
| [rrweb-cssom](https://www.npmjs.com/package/rrweb-cssom/v/0.8.0) | 0.8.0 | MIT |
| [safer-buffer](https://www.npmjs.com/package/safer-buffer/v/2.1.2) | 2.1.2 | MIT |
| [saxes](https://www.npmjs.com/package/saxes/v/6.0.0) | 6.0.0 | ISC |
| [symbol-tree](https://www.npmjs.com/package/symbol-tree/v/3.2.4) | 3.2.4 | MIT |
| [tldts](https://www.npmjs.com/package/tldts/v/6.1.86) | 6.1.86 | MIT |
| [tldts-core](https://www.npmjs.com/package/tldts-core/v/6.1.86) | 6.1.86 | MIT |
| [tough-cookie](https://www.npmjs.com/package/tough-cookie/v/5.1.2) | 5.1.2 | BSD-3-Clause |
| [tr46](https://www.npmjs.com/package/tr46/v/5.1.1) | 5.1.1 | MIT |
| [w3c-xmlserializer](https://www.npmjs.com/package/w3c-xmlserializer/v/5.0.0) | 5.0.0 | MIT |
| [webidl-conversions](https://www.npmjs.com/package/webidl-conversions/v/7.0.0) | 7.0.0 | BSD-2-Clause |
| [whatwg-encoding](https://www.npmjs.com/package/whatwg-encoding/v/3.1.1) | 3.1.1 | MIT |
| [whatwg-mimetype](https://www.npmjs.com/package/whatwg-mimetype/v/4.0.0) | 4.0.0 | MIT |
| [whatwg-url](https://www.npmjs.com/package/whatwg-url/v/14.2.0) | 14.2.0 | MIT |
| [ws](https://www.npmjs.com/package/ws/v/8.23.2) | 8.23.2 | MIT |
| [xml-name-validator](https://www.npmjs.com/package/xml-name-validator/v/5.0.0) | 5.0.0 | Apache-2.0 |
| [xmlchars](https://www.npmjs.com/package/xmlchars/v/2.2.0) | 2.2.0 | MIT |
