import { Client } from 'ssh2'

const conn = new Client()

conn.on('ready', () => {
  console.log('[TEST] SSH 연결 성공!')

  conn.shell((err, stream) => {
    if (err) {
      console.log('[TEST] ❌ shell 오류:', err.message)
      conn.end()
      return
    }

    console.log('[TEST] shell 채널 오픈 성공!')

    // 1초 대기 후 enable 모드 진입 및 source 명령 실행
    setTimeout(() => {
      console.log('[TEST] enable 모드 진입 중...')
      stream.write('enable\n')

      setTimeout(() => {
        console.log('[TEST] source 명령 실행 중...')
        stream.write('source /intflash/config_Samsung-BB1.conf\n')
        stream.write('exit\n')
      }, 500)
    }, 1000)

    let output = ''
    stream.on('data', (data) => {
      output += data.toString()
    })

    stream.on('close', () => {
      console.log('[TEST] shell 종료')
      console.log('[TEST] ===== 출력 =====')
      console.log(output)
      console.log('[TEST] ===============')
      conn.end()
    })

    stream.on('error', (err) => {
      console.log('[TEST] ❌ stream 오류:', err.message)
    })
  })
})

conn.on('error', (err) => {
  console.log('[TEST] ❌ SSH 오류:', err.message)
})

console.log('[TEST] BB1 장비에 shell로 연결 중...')
conn.connect({
  host: '10.120.41.16',
  port: 22,
  username: 'admin',
  password: 'password',
  readyTimeout: 10000,
  algorithms: { serverHostKey: ['ssh-rsa', 'ecdsa-sha2-nistp256'] }
})
