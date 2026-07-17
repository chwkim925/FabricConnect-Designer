import http from 'http'
import net from 'net'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import os from 'os'
import dgram from 'dgram'
import { Client } from 'ssh2'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// 락 파일을 통한 중복 실행 방지
const lockFilePath = path.join(os.tmpdir(), 'fabric-connect-api.lock')

// 기존 락 파일 확인
if (fs.existsSync(lockFilePath)) {
  try {
    const oldPid = fs.readFileSync(lockFilePath, 'utf-8').trim()
    console.log(`Previous API server instance (PID: ${oldPid}) detected. Cleaning up...`)
  } catch (e) {
    // 락 파일 읽기 실패 무시
  }
}

// 현재 프로세스 ID를 락 파일에 저장
fs.writeFileSync(lockFilePath, process.pid.toString(), 'utf-8')

// 프로세스 종료 시 락 파일 삭제
process.on('exit', () => {
  try {
    if (fs.existsSync(lockFilePath)) {
      fs.unlinkSync(lockFilePath)
    }
  } catch (e) {
    // 락 파일 삭제 실패 무시
  }
})

process.on('SIGINT', () => {
  try {
    if (fs.existsSync(lockFilePath)) {
      fs.unlinkSync(lockFilePath)
    }
  } catch (e) {
    // 무시
  }
  process.exit(0)
})

// 백그라운드 처리 상태 저장소
let applyConfigStatus = {
  processing: false,
  logs: [],
  total: 0,
  completed: 0,
  stopped: false
}

const server = http.createServer((req, res) => {
  // CORS 헤더 추가
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') {
    res.writeHead(200)
    res.end()
    return
  }

  // DESIGN 저장
  if (req.url === '/api/save-design' && req.method === 'POST') {
    let body = ''
    req.on('data', chunk => {
      body += chunk.toString()
    })
    req.on('end', () => {
      try {
        const { name, data } = JSON.parse(body)
        const designsDir = path.join(__dirname, 'Design_save')

        // Design_save 폴더 생성
        if (!fs.existsSync(designsDir)) {
          fs.mkdirSync(designsDir, { recursive: true })
        }

        // 파일명 생성 (사용자 입력 이름 또는 기본 이름)
        const filename = `${name}.json`
        const filePath = path.join(designsDir, filename)

        // 파일 저장
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8')

        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({
          success: true,
          filename,
          message: `Design saved: ${name}`
        }))
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ success: false, error: err.message }))
      }
    })
  }
  // DESIGN 목록 조회
  else if (req.url === '/api/load-designs' && req.method === 'GET') {
    try {
      const designsDir = path.join(__dirname, 'Design_save')

      if (!fs.existsSync(designsDir)) {
        fs.mkdirSync(designsDir, { recursive: true })
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ success: true, designs: [] }))
        return
      }

      const files = fs.readdirSync(designsDir)
        .filter(file => file.endsWith('.json'))
        .map(file => {
          const filePath = path.join(designsDir, file)
          const stat = fs.statSync(filePath)
          const name = file.replace('.json', '')
          return {
            filename: file,
            name,
            size: stat.size,
            modified: stat.mtime.toISOString()
          }
        })
        .sort((a, b) => new Date(b.modified) - new Date(a.modified))

      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ success: true, designs: files }))
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ success: false, error: err.message }))
    }
  }
  // DESIGN 로드
  else if (req.url.startsWith('/api/load-design/') && req.method === 'GET') {
    try {
      const filename = decodeURIComponent(req.url.replace('/api/load-design/', ''))
      const designsDir = path.join(__dirname, 'Design_save')
      const filePath = path.join(designsDir, filename)

      // 경로 조작 공격 방지
      if (!filePath.startsWith(designsDir)) {
        res.writeHead(403, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ success: false, error: 'Access denied' }))
        return
      }

      if (!fs.existsSync(filePath)) {
        res.writeHead(404, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ success: false, error: 'File not found' }))
        return
      }

      const content = fs.readFileSync(filePath, 'utf-8')
      const data = JSON.parse(content)

      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ success: true, data }))
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ success: false, error: err.message }))
    }
  }
  // DESIGN 삭제
  else if (req.url.startsWith('/api/delete-design/') && req.method === 'DELETE') {
    try {
      // URL에서 쿼리스트링 제거
      const urlPath = req.url.split('?')[0]
      const filename = decodeURIComponent(urlPath.replace('/api/delete-design/', ''))
      const designsDir = path.join(__dirname, 'Design_save')
      const filePath = path.join(designsDir, filename)

      console.log(`[DELETE] Attempting to delete: ${filename}`)
      console.log(`[DELETE] Full path: ${filePath}`)

      // 경로 조작 공격 방지
      if (!filePath.startsWith(designsDir)) {
        console.log(`[DELETE] Access denied - path traversal attempt`)
        res.writeHead(403, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ success: false, error: 'Access denied' }))
        return
      }

      if (!fs.existsSync(filePath)) {
        console.log(`[DELETE] File not found: ${filePath}`)
        res.writeHead(404, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ success: false, error: 'File not found' }))
        return
      }

      fs.unlinkSync(filePath)
      console.log(`[DELETE] Successfully deleted: ${filename}`)

      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ success: true, message: `Design deleted: ${filename}` }))
    } catch (err) {
      console.error(`[DELETE] Error: ${err.message}`)
      res.writeHead(500, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ success: false, error: err.message }))
    }
  }
  // CONFIG 저장 (기존)
  else if (req.url === '/api/save-config' && req.method === 'POST') {
    let body = ''
    req.on('data', chunk => {
      body += chunk.toString()
    })
    req.on('end', () => {
      try {
        const { content } = JSON.parse(body)

        // 날짜 폴더 생성
        const today = new Date()
        const dateStr = today.getFullYear().toString().slice(-2) +
          String(today.getMonth() + 1).padStart(2, '0') +
          String(today.getDate()).padStart(2, '0')

        const resultsDir = path.join(__dirname, 'Results')

        // 같은 날짜의 폴더가 있는지 확인
        let folderName = `${dateStr}-1`
        let folderPath = path.join(resultsDir, folderName)
        let counter = 1

        while (fs.existsSync(folderPath)) {
          counter++
          folderName = `${dateStr}-${counter}`
          folderPath = path.join(resultsDir, folderName)
        }

        // 폴더 생성
        if (!fs.existsSync(resultsDir)) {
          fs.mkdirSync(resultsDir, { recursive: true })
        }
        fs.mkdirSync(folderPath, { recursive: true })

        // 파일명 생성 (260714-1_Total_Configs.txt 형식)
        const filename = `${folderName}_Total_Configs.txt`

        // 파일 저장
        const filePath = path.join(folderPath, filename)
        fs.writeFileSync(filePath, content)

        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({
          success: true,
          filename,
          folder: folderName,
          fullPath: filePath
        }))
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ success: false, error: err.message }))
      }
    })
  }
  // CONFIG 적용 (SSH + SFTP)
  else if (req.url === '/api/apply-config' && req.method === 'POST') {
    let body = ''
    req.on('data', chunk => {
      body += chunk.toString()
    })
    req.on('end', () => {
      try {
        const { deviceConfigs } = JSON.parse(body)
        console.log('[API] Received', deviceConfigs.length, 'device configs')

        // 상태 초기화 및 로그 시작
        applyConfigStatus = {
          processing: true,
          logs: ['🔄 설정 적용이 시작되었습니다...', '💾 설정 파일을 FTP_TFTP 폴더에 저장 중...'],
          total: deviceConfigs.length,
          completed: 0,
          stopped: false
        }

        // 즉시 응답 보내기
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ success: true, message: '설정 적용이 시작되었습니다' }))

        // 백그라운드에서 실제 처리
        setTimeout(async () => {
          console.log('[BACKGROUND] Starting device config application...')

          // 1단계: 설정 파일을 FTP_TFTP 폴더에 저장
          deviceConfigs.forEach(device => {
            const filePath = path.join(ftpTftpDir, device.filename)
            fs.writeFileSync(filePath, device.content, 'utf-8')
            console.log(`[BACKGROUND] Saved ${device.filename} to FTP_TFTP folder`)
            applyConfigStatus.logs.push(`✓ ${device.filename} 저장 완료`)
          })

          applyConfigStatus.logs.push(`🚀 SSH를 통해 각 장비에 설정 적용 중...`)

          // 2단계: 순차적으로 각 장비 처리
          for (let idx = 0; idx < deviceConfigs.length; idx++) {
            if (applyConfigStatus.stopped) {
              console.log('[BACKGROUND] Apply config stopped by user')
              break
            }

            const device = deviceConfigs[idx]
            const { hostname, ip, isEXOS, filename } = device

            const logMsg = `⏳ ${hostname} (${ip}) 설정 다운로드 및 적용 중... (${idx + 1}/${deviceConfigs.length})`
            console.log('[BACKGROUND]', logMsg)
            applyConfigStatus.logs.push(logMsg)

            // SSH 연결 및 설정 적용
            await new Promise((resolve) => {
              const username = 'admin'
              const password = 'password'
              let processed = false

              const conn = new Client()
              const timeout = setTimeout(() => {
                if (!processed) {
                  processed = true
                  const errMsg = `❌ ${hostname}: SSH 연결 실패`
                  console.log('[BACKGROUND]', errMsg)
                  applyConfigStatus.logs.push(errMsg)
                  conn.end()
                  resolve()
                }
              }, 15000)

              conn.on('ready', () => {
                if (processed) return
                clearTimeout(timeout)
                processed = true

                console.log(`[BACKGROUND] ${hostname}: SSH connection successful`)

                const remotePath = isEXOS ? `/usr/local/cfg/${filename}` : `/intflash/${filename}`
                const runCommand = isEXOS ? `run script /usr/local/cfg/${filename}` : `source /intflash/${filename}`

                conn.sftp((err, sftp) => {
                  if (err) {
                    const errMsg = `❌ ${hostname}: SFTP 오류 - ${err.message}`
                    console.log('[BACKGROUND]', errMsg)
                    applyConfigStatus.logs.push(errMsg)
                    conn.end()
                    resolve()
                    return
                  }

                  const buffer = Buffer.from(device.content, 'utf-8')
                  console.log(`[BACKGROUND] ${hostname}: Uploading ${filename} via SFTP to ${remotePath}`)
                  applyConfigStatus.logs.push(`📤 ${hostname}: SFTP 업로드 중...`)

                  sftp.writeFile(remotePath, buffer, (err) => {
                    if (err) {
                      const errMsg = `❌ ${hostname}: 파일 업로드 실패 - ${err.message}`
                      console.log('[BACKGROUND]', errMsg)
                      applyConfigStatus.logs.push(errMsg)
                      conn.end()
                      resolve()
                      return
                    }

                    console.log(`[BACKGROUND] ${hostname}: File uploaded successfully`)
                    applyConfigStatus.logs.push(`✓ ${hostname}: 파일 업로드 완료`)

                    // SFTP 연결 안전하게 종료
                    sftp.end()
                    setTimeout(() => {
                      conn.end()
                    }, 500)

                    // 15초 대기 후 새 연결로 shell 명령 실행 (연결 완전 해제 대기)
                    setTimeout(() => {
                      console.log(`[BACKGROUND] ${hostname}: Creating new connection for run command after 15s wait`)
                      const shellConn = new Client()

                      shellConn.on('ready', () => {
                        console.log(`[BACKGROUND] ${hostname}: Opening shell channel for source command`)
                        shellConn.shell((err, stream) => {
                          if (err) {
                            const errMsg = `❌ ${hostname}: 셸 오류 - ${err.message}`
                            console.log('[BACKGROUND]', errMsg)
                            applyConfigStatus.logs.push(errMsg)
                            shellConn.end()
                            resolve()
                            return
                          }

                          console.log(`[BACKGROUND] ${hostname}: Shell opened`)

                          let commandClosed = false
                          let commandOutput = ''
                          let commandSent = false
                          let firstDataReceived = false

                          const commandTimeout = setTimeout(() => {
                            if (!commandClosed) {
                              console.log(`[BACKGROUND] ${hostname}: Shell execution timeout (30s), closing`)
                              commandClosed = true
                              stream.end()
                            }
                          }, 30000) // 30초 타임아웃

                          // 모든 출력 수집 및 프롬프트 감지
                          stream.on('data', (data) => {
                            const output = data.toString()
                            commandOutput += output
                            console.log(`[BACKGROUND] ${hostname}: Received ${data.length} bytes`)

                            // 첫 데이터(프롬프트)를 받았으면 enable 모드 진입 후 명령 전송
                            if (!commandSent && !firstDataReceived) {
                              firstDataReceived = true
                              console.log(`[BACKGROUND] ${hostname}: Shell prompt received (${output.length} bytes), entering enable mode...`)
                              // VOSS에서 source 명령은 enable 모드에서만 작동
                              stream.write('enable\n')

                              // Enable 모드 진입 후 source 명령 실행
                              setTimeout(() => {
                                console.log(`[BACKGROUND] ${hostname}: Executing: ${runCommand}`)
                                stream.write(runCommand + '\n')
                                commandSent = true
                              }, 1000)
                            }
                          })

                          stream.on('close', () => {
                            if (!commandClosed) {
                              clearTimeout(commandTimeout)
                              commandClosed = true
                            }
                            console.log(`[BACKGROUND] ${hostname}: Shell closed. Total output: ${commandOutput.length} bytes, Command sent: ${commandSent}`)

                            if (!commandSent) {
                              const warnMsg = `⚠️ ${hostname}: 명령이 전송되지 않음 (프롬프트 없음)`
                              console.log('[BACKGROUND]', warnMsg)
                              applyConfigStatus.logs.push(warnMsg)
                            } else {
                              const successMsg = `✅ ${hostname}: 설정 적용 완료 (${commandOutput.length} bytes)`
                              console.log('[BACKGROUND]', successMsg)
                              applyConfigStatus.logs.push(successMsg)
                            }

                            applyConfigStatus.completed = idx + 1
                            shellConn.end()
                            resolve()
                          })

                          stream.on('error', (err) => {
                            if (!commandClosed) {
                              clearTimeout(commandTimeout)
                              commandClosed = true
                            }
                            const errMsg = `❌ ${hostname}: 셸 오류 - ${err.message}`
                            console.log('[BACKGROUND]', errMsg)
                            applyConfigStatus.logs.push(errMsg)
                            shellConn.end()
                            resolve()
                          })

                          // 명령 실행 완료 대기 (20초)
                          setTimeout(() => {
                            if (!commandClosed) {
                              console.log(`[BACKGROUND] ${hostname}: Configuration execution timeout (20s), closing stream`)
                              stream.end()
                            }
                          }, 20000) // 설정 파일 실행에 20초 대기
                        })
                      })

                      shellConn.on('error', (err) => {
                        const errMsg = `❌ ${hostname}: SSH 재연결 실패 - ${err.message}`
                        console.log('[BACKGROUND]', errMsg)
                        applyConfigStatus.logs.push(errMsg)
                        resolve()
                      })

                      let shellConnReady = false
                      shellConn.on('ready', () => {
                        shellConnReady = true
                      })

                      shellConn.connect({
                        host: ip,
                        port: 22,
                        username,
                        password,
                        readyTimeout: 10000,
                        algorithms: { serverHostKey: ['ssh-rsa', 'ecdsa-sha2-nistp256'] }
                      })

                      // 30초 타임아웃 (설정 완료 후 자동 정리)
                      setTimeout(() => {
                        if (!commandClosed) {
                          console.log(`[BACKGROUND] ${hostname}: Shell execution exceeded 30s, forcing close`)
                          shellConn.end()
                        }
                      }, 30000)
                    }, 15000)
                  })
                })
              })

              conn.on('error', (err) => {
                if (!processed) {
                  processed = true
                  clearTimeout(timeout)
                  const errMsg = `❌ ${hostname}: SSH 연결 오류 - ${err.message}`
                  console.log('[BACKGROUND]', errMsg)
                  applyConfigStatus.logs.push(errMsg)
                  resolve()
                }
              })

              conn.connect({
                host: ip,
                port: 22,
                username,
                password,
                readyTimeout: 10000,
                algorithms: { serverHostKey: ['ssh-rsa', 'ecdsa-sha2-nistp256'] }
              })
            })
          }

          applyConfigStatus.logs.push('🎉 모든 설정 적용 완료!')
          applyConfigStatus.processing = false
          console.log('[BACKGROUND] All device configs processed')
        }, 500)
      } catch (err) {
        console.error('[API] Error:', err)
        res.writeHead(500, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ success: false, error: err.message }))
      }
    })
  }
  // 진행 상황 조회
  else if (req.url === '/api/apply-config-status' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({
      success: true,
      status: applyConfigStatus
    }))
  }
  // 작업 중지
  else if (req.url === '/api/apply-config-stop' && req.method === 'POST') {
    applyConfigStatus.stopped = true
    applyConfigStatus.logs.push('🛑 작업이 중지되었습니다')
    applyConfigStatus.processing = false

    console.log('[API] APPLY CONFIG stopped by user')
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ success: true, message: '작업이 중지되었습니다' }))
  }
  // 설정 파일 다운로드 (HTTP)
  else if (req.url.startsWith('/files/') && req.method === 'GET') {
    const filename = decodeURIComponent(req.url.replace('/files/', ''))
    const filePath = path.join(ftpTftpDir, filename)

    // 경로 조작 공격 방지
    if (!filePath.startsWith(ftpTftpDir)) {
      res.writeHead(403, { 'Content-Type': 'text/plain' })
      res.end('Access denied')
      return
    }

    if (!fs.existsSync(filePath)) {
      res.writeHead(404, { 'Content-Type': 'text/plain' })
      res.end('File not found')
      return
    }

    const content = fs.readFileSync(filePath, 'utf-8')
    res.writeHead(200, {
      'Content-Type': 'text/plain',
      'Content-Length': Buffer.byteLength(content)
    })
    res.end(content)
  }
  else {
    res.writeHead(404)
    res.end()
  }
})

// FTP_TFTP 폴더 초기화
const ftpTftpDir = path.join(__dirname, 'FTP_TFTP')
if (!fs.existsSync(ftpTftpDir)) {
  fs.mkdirSync(ftpTftpDir, { recursive: true })
  console.log(`Created FTP_TFTP directory: ${ftpTftpDir}`)
}

// 간단한 TFTP 서버 (UDP 포트 69)
const tftpSocket = dgram.createSocket('udp4')

tftpSocket.on('message', (msg, rinfo) => {
  try {
    const opcode = msg.readUInt16BE(0)

    if (opcode === 1) { // RRQ (Read Request)
      const nullIndex = msg.indexOf(0, 2)
      const filename = msg.toString('utf8', 2, nullIndex)
      const filePath = path.join(ftpTftpDir, filename)

      console.log(`[TFTP] RRQ from ${rinfo.address}:${rinfo.port} for file: ${filename}`)

      // 경로 조작 공격 방지
      if (!filePath.startsWith(ftpTftpDir)) {
        console.log(`[TFTP] Access denied: path traversal attempt`)
        return
      }

      if (!fs.existsSync(filePath)) {
        console.log(`[TFTP] File not found: ${filePath}`)
        // Error packet: opcode 5, error code 1 (file not found)
        const errPacket = Buffer.alloc(4)
        errPacket.writeUInt16BE(5, 0) // ERROR
        errPacket.writeUInt16BE(1, 2) // File not found
        tftpSocket.send(errPacket, rinfo.port, rinfo.address)
        return
      }

      const fileContent = fs.readFileSync(filePath)
      console.log(`[TFTP] Sending file: ${filename} (${fileContent.length} bytes)`)

      let blockNum = 1
      let offset = 0
      const blockSize = 512
      let ackTimeout

      const sendBlock = () => {
        const block = fileContent.slice(offset, offset + blockSize)
        const packet = Buffer.alloc(block.length + 4)
        packet.writeUInt16BE(3, 0) // DATA opcode
        packet.writeUInt16BE(blockNum, 2)
        block.copy(packet, 4)

        tftpSocket.send(packet, rinfo.port, rinfo.address, (err) => {
          if (err) console.error('[TFTP] Send error:', err)
        })

        offset += blockSize
        blockNum++

        // 마지막 패킷이면 종료
        if (block.length < blockSize) {
          console.log(`[TFTP] Transfer complete for ${filename}`)
          return
        }
      }

      // 파일 전송 시작
      sendBlock()
      setInterval(sendBlock, 100)
    }
  } catch (err) {
    console.error('[TFTP] Error:', err)
  }
})

tftpSocket.bind(69, '0.0.0.0', () => {
  console.log('[TFTP] Server running on UDP port 69 (FTP_TFTP folder)')
})

tftpSocket.on('error', (err) => {
  console.error('[TFTP] Socket error:', err)
})

// 간단한 FTP 서버 (포트 21)
const ftpControl = net.createServer((socket) => {
  console.log(`[FTP] Client connected from ${socket.remoteAddress}:${socket.remotePort}`)

  socket.write('220 Welcome to Fabric Connect FTP Server\r\n')

  let username = null
  let mode = 'port' // ACTIVE mode
  let dataConnection = null
  let currentFile = null

  const sendReply = (code, message) => {
    socket.write(`${code} ${message}\r\n`)
  }

  socket.on('data', (data) => {
    const line = data.toString().trim()
    const parts = line.split(/\s+/)
    const cmd = parts[0].toUpperCase()
    const arg = parts.slice(1).join(' ')

    console.log(`[FTP] Command: ${cmd} ${arg}`)

    switch (cmd) {
      case 'USER':
        // Anonymous 로그인 허용
        username = arg
        sendReply(331, 'User name accepted, please come again.')
        break
      case 'PASS':
        sendReply(230, 'User logged in, proceed.')
        break
      case 'TYPE':
        if (arg === 'I' || arg === 'A') {
          sendReply(200, 'Type set to ' + (arg === 'I' ? 'BINARY' : 'ASCII'))
        }
        break
      case 'PASV':
        // PASV mode는 복잡하므로, 일단 지원하지 않음
        sendReply(500, 'Command not supported')
        break
      case 'RETR':
        // 파일 다운로드
        const filePath = path.join(ftpTftpDir, arg)
        if (!filePath.startsWith(ftpTftpDir)) {
          sendReply(550, 'Access denied')
          break
        }
        if (!fs.existsSync(filePath)) {
          sendReply(550, 'File not found')
          break
        }
        const fileContent = fs.readFileSync(filePath)
        sendReply(125, 'Data connection already open; Transfer starting.')
        socket.write(fileContent)
        sendReply(226, 'Transfer complete.')
        break
      case 'STOR':
        // 파일 업로드
        sendReply(550, 'Upload not supported')
        break
      case 'PWD':
        sendReply(257, '"/" is the current directory')
        break
      case 'CWD':
      case 'XCWD':
        sendReply(250, 'OK')
        break
      case 'LIST':
      case 'NLST':
        const files = fs.readdirSync(ftpTftpDir)
        let listing = files.join('\r\n')
        sendReply(125, 'Data connection already open; Transfer starting.')
        socket.write(listing + '\r\n')
        sendReply(226, 'Transfer complete.')
        break
      case 'QUIT':
        sendReply(221, 'Goodbye.')
        socket.end()
        break
      default:
        sendReply(500, 'Command not recognized')
    }
  })

  socket.on('end', () => {
    console.log(`[FTP] Client disconnected`)
  })

  socket.on('error', (err) => {
    console.error(`[FTP] Error:`, err)
  })
})

ftpControl.listen(21, '0.0.0.0', () => {
  console.log('[FTP] Server running on TCP port 21 (FTP_TFTP folder)')
})

ftpControl.on('error', (err) => {
  console.error('[FTP] Server error:', err)
})

console.log(`[FTP/TFTP] Storage directory: ${ftpTftpDir}`)

server.listen(3001, () => {
  console.log('API Server running on http://localhost:3001')
})
