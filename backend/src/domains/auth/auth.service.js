import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import prisma from '../../config/db.js'
import { config } from '../../config/env.js'

export async function register(email, password, name) {
  const existingUser = await prisma.user.findUnique({ where: { email } })

  if (existingUser) {
    const error = new Error('User already exists')
    error.code = 'P2002'
    error.meta = { target: ['email'] }
    throw error
  }

  const passwordHash = await bcrypt.hash(password, 10)

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      name: name || null,
      plan: 'FREE'
    }
  })

  return generateTokens(user)
}

export async function login(email, password) {
  const user = await prisma.user.findUnique({ where: { email } })

  if (!user) {
    const error = new Error('Invalid credentials')
    error.statusCode = 401
    throw error
  }

  const passwordMatch = await bcrypt.compare(password, user.passwordHash)

  if (!passwordMatch) {
    const error = new Error('Invalid credentials')
    error.statusCode = 401
    throw error
  }

  return generateTokens(user)
}

export async function refresh(refreshToken) {
  try {
    const decoded = jwt.verify(refreshToken, config.JWT_REFRESH_SECRET)
    const user = await prisma.user.findUnique({ where: { id: decoded.sub } })

    if (!user) {
      const error = new Error('User not found')
      error.statusCode = 401
      throw error
    }

    const accessToken = jwt.sign(
      {
        sub: user.id,
        email: user.email,
        plan: user.plan
      },
      config.JWT_SECRET,
      { expiresIn: '15m' }
    )

    return { accessToken }
  } catch (err) {
    const error = new Error('Invalid refresh token')
    error.statusCode = 401
    throw error
  }
}

export function generateTokens(user) {
  const accessToken = jwt.sign(
    {
      sub: user.id,
      email: user.email,
      plan: user.plan
    },
    config.JWT_SECRET,
    { expiresIn: '15m' }
  )

  const refreshToken = jwt.sign(
    {
      sub: user.id
    },
    config.JWT_REFRESH_SECRET,
    { expiresIn: '30d' }
  )

  return { accessToken, refreshToken, user }
}
