import { Client } from 'ssh2'

const conn = new Client()

console.log('[TEST] L2-1에 SFTP 연결 시도 중...')

conn.on('ready', () => {
  console.log('[TEST] SSH 연결 성공!')

  // SFTP 시작
  conn.sftp((err, sftp) => {
    if (err) {
      console.log('[TEST] ❌ SFTP 오류:', err.message)
      conn.end()
      process.exit(1)
    }

    console.log('[TEST] ✅ SFTP 채널 오픈 성공!')

    // 테스트 파일 업로드
    const testContent = Buffer.from('# Test EXOS config\necho "SFTP test successful"', 'utf-8')
    const path = '/usr/local/cfg/test_config.xsf'

    console.log(`[TEST] EXOS 경로에 업로드: ${path}`)

    sftp.writeFile(path, testContent, (err) => {
      if (err) {
        console.log(`[TEST] ❌ 파일 업로드 실패:`, err.message)
        conn.end()
        process.exit(1)
      }

      console.log(`[TEST] ✅ 파일 업로드 성공!`)

      // 업로드된 파일 확인
      sftp.stat(path, (err, stats) => {
        if (err) {
          console.log('[TEST] ❌ 파일 확인 실패:', err.message)
        } else {
          console.log('[TEST] ✅ 파일 확인 성공!')
          console.log('[TEST] 파일 크기:', stats.size, 'bytes')
        }

        conn.end()
        process.exit(0)
      })
    })
  })
})

conn.on('error', (err) => {
  console.log('[TEST] ❌ SSH 연결 오류:', err.message)
  process.exit(1)
})

console.log('[TEST] L2-1 (10.120.41.19)에 연결 중...')
conn.connect({
  host: '10.120.41.19',
  port: 22,
  username: 'admin',
  password: 'password',
  readyTimeout: 10000,
  algorithms: { serverHostKey: ['ssh-rsa', 'ecdsa-sha2-nistp256'] }
})

// 15초 타임아웃
setTimeout(() => {
  console.log('[TEST] ❌ 타임아웃 - L2-1에 접근할 수 없습니다')
  conn.end()
  process.exit(1)
}, 15000)
