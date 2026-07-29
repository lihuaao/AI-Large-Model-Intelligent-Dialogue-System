import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'

interface UserStore {
  id: string
  username: string
  password: string
  email?: string
  role: string
}

@Injectable()
export class AuthService {
  private users: UserStore[] = []

  constructor(private jwtService: JwtService) {
    this.users.push({
      id: '1',
      username: 'admin',
      password: 'admin123',
      email: 'admin@example.com',
      role: 'admin',
    })
  }

  async register(body: { username: string; password: string; email?: string }) {
    const exists = this.users.find((u) => u.username === body.username)
    if (exists) throw new ConflictException('用户名已存在')

    const user: UserStore = {
      id: String(this.users.length + 1),
      username: body.username,
      password: body.password,
      email: body.email,
      role: 'user',
    }
    this.users.push(user)

    return { id: user.id, username: user.username }
  }

  async login(username: string, password: string) {
    const user = this.users.find((u) => u.username === username && u.password === password)
    if (!user) throw new UnauthorizedException('用户名或密码错误')

    const payload = { sub: user.id, username: user.username, role: user.role }
    return {
      accessToken: this.jwtService.sign(payload),
      refreshToken: this.jwtService.sign(payload, { expiresIn: '7d' }),
      user: { id: user.id, username: user.username, role: user.role },
    }
  }

  async refresh(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken)
      return { accessToken: this.jwtService.sign({ sub: payload.sub, username: payload.username, role: payload.role }) }
    } catch {
      throw new UnauthorizedException('Token 已过期')
    }
  }

  async validateUser(id: string) {
    return this.users.find((u) => u.id === id)
  }
}
