# 储能约束下的作业接管

三组模拟机柜提供供电、计算与检查点对象的历史观测。

## 现场资料

- inputs/site.json 是设备能力、场地图和现场登记资料，字段按所在设备的单位读。
- inputs/telemetry.json 是设备观测来件。receivedAt 是网关收件时间，device 标识发送端，type 标识消息，payload 内的 at、readingAt、observedAt、sampleAt 或区间起止是设备观测时间。时间以场景起点起算的秒表示，各资料使用同一时间轴。原样保留补报与重送。

功率和电量分别用 kW 与 kWh，保留电量 reserveKWh 不供计算接力使用。freshWithinS 自设备实测时间算起。localCommitment 是其时储能控制器已确认能给指定作业保持的最低功率及本地截止。在此范围内掉线不会立即撤销已确认的供电，承诺结束后的可用量仍需新观测。机柜同时受供电和 GPU 容量限制，跨柜检查点按对应链路可用速度，文件大小为十进制 MB。写入事件和分片 stamp 对应同一检查点，不表示目标端具备完整恢复副本。readable 按目标端、检查点标识、步数与分片表解释。

## 本地检查

使用 Node.js 22。读取工具会显示资料段、设备和来件数，可传入另一份包含两种 JSON 的目录。

```sh
npm ci --offline --ignore-scripts --no-audit --no-fund
node inspect-inputs.mjs
npm test
```

现有测试检查载荷读取、备用目录及坏记录提示。设备动作由本地合成数据和仿真定义。
