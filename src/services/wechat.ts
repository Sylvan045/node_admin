import https from 'https'

const APPID = process.env.WECHAT_APPID || ''
const SECRET = process.env.WECHAT_SECRET || ''

let cachedToken = ''
let tokenExpireAt = 0

function httpGetJSON(url: string): Promise<any> {
  return new Promise((resolve, reject) => {
    https
      .get(url, (res) => {
        let data = ''
        res.on('data', (chunk) => (data += chunk))
        res.on('end', () => {
          try {
            resolve(JSON.parse(data))
          } catch (e) {
            reject(e)
          }
        })
      })
      .on('error', reject)
  })
}

function httpPostJSON(url: string, payload: any): Promise<any> {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(payload)
    const req = https.request(
      url,
      { method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } },
      (res) => {
        let body = ''
        res.on('data', (chunk) => (body += chunk))
        res.on('end', () => {
          try {
            resolve(JSON.parse(body))
          } catch (e) {
            reject(e)
          }
        })
      }
    )
    req.on('error', reject)
    req.write(data)
    req.end()
  })
}

export async function getAccessToken(): Promise<string> {
  const now = Date.now()
  if (cachedToken && tokenExpireAt > now + 10 * 1000) {
    return cachedToken
  }
  const url = `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${APPID}&secret=${SECRET}`
  const res = await httpGetJSON(url)
  cachedToken = res.access_token || ''
  tokenExpireAt = now + (res.expires_in ? res.expires_in * 1000 : 7000 * 1000)
  return cachedToken
}

export async function code2Session(code: string): Promise<{ openid?: string; unionid?: string; session_key?: string }> {
  const url = `https://api.weixin.qq.com/sns/jscode2session?appid=${APPID}&secret=${SECRET}&js_code=${code}&grant_type=authorization_code`
  const res = await httpGetJSON(url)
  return res
}

export async function sendSubscribeMessage(toUser: string, templateId: string, data: any, page?: string): Promise<any> {
  const token = await getAccessToken()
  const url = `https://api.weixin.qq.com/cgi-bin/message/subscribe/send?access_token=${token}`
  const payload = { touser: toUser, template_id: templateId, data, ...(page ? { page } : {}) }
  const res = await httpPostJSON(url, payload)
  return res
}
