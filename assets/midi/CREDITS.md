# 预设钢琴曲 · MIDI 来源

这些 `.mid` 取自 **midicn-lib**（<https://lib.midicn.com>，数据仓 `midicn/midi-library`）
的 `main/classical-open` 区（该区声明许可允许使用；逐曲来源与许可见库内 `catalog.json` 与 `PROVENANCE.md`）。

曲目本身均为公有领域作品；MIDI 由上游（Mutopia / PDMX 等）制作。若后续替换曲目，
保持这里的 id 与 `assets/js/songmidi.js` 的 key 一致即可。

| key | 曲目 | 作曲家 | midicn id |
| --- | --- | --- | --- |
| bach | C 大调前奏曲 BWV 846 | 巴赫 | pdmx-000226 |
| bach-air | G 弦上的咏叹调 | 巴赫 | pdmx-002391 |
| elise | 致爱丽丝 | 贝多芬 | pdmx-001168 |
| moonlight | 月光奏鸣曲 | 贝多芬 | pdmx-001386 |
| chopin | 夜曲 | 肖邦 | mutopia-000682 |
| chopin-waltz | 圆舞曲 Op.64 | 肖邦 | pdmx-001790 |
| liszt | 爱之梦 | 李斯特 | pdmx-002130 |
| rach | 前奏曲 Op.3 No.2 | 拉赫玛尼诺夫 | mutopia-001360 |
| liebesleid | 爱之忧伤（克莱斯勒原作） | 拉赫玛尼诺夫 | pdmx-001222 |
| gymno | 吉诺佩蒂 No.1 | 萨蒂 | mutopia-001411 |
| debussy | 月光 | 德彪西 | pdmx-000017 |
| canon | 卡农 | 帕赫贝尔 | pdmx-002546 |
| schubert | 小夜曲 | 舒伯特 | pdmx-001767 |
| turkish | 土耳其进行曲 | 莫扎特 | pdmx-001170 |
| swan | 天鹅湖 | 柴可夫斯基 | pdmx-001522 |
| dvorak | 幽默曲 | 德沃夏克 | pdmx-001503 |

`assets/js/songmidi.js` 是这些文件的 base64 版本（单文件版也要能离线播放）。
