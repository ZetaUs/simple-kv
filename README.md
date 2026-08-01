# simple-kv

## API 调用示例（程序调用，和你之前自建 KV 接口风格统一）

```bash
#写入
curl -X PUT https://kv.zztxer.dpdns.org/api/testkey -d "hello world"
#读取
curl https://kv.zztxer.dpdns.org/api/testkey
#删除
curl -X DELETE https://kv.zztxer.dpdns.org/api/testkey
#列出所有key
curl https://kv.zztxer.dpdns.org/list
```