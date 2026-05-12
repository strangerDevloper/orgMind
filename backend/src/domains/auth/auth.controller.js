import * as authService from './auth.service.js'

export async function register(req, res, next) {
  try {
    const { email, password, name } = req.body
    const { accessToken, refreshToken, user } = await authService.register(
      email,
      password,
      name
    )

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 30 * 24 * 60 * 60 * 1000
    })

    return res.status(201).json({
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        plan: user.plan
      }
    })
  } catch (err) {
    next(err)
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body
    const { accessToken, refreshToken, user } = await authService.login(email, password)

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 30 * 24 * 60 * 60 * 1000
    })

    return res.json({
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        plan: user.plan
      }
    })
  } catch (err) {
    next(err)
  }
}

export async function refresh(req, res, next) {
  try {
    const refreshToken = req.cookies.refreshToken

    if (!refreshToken) {
      return res.status(401).json({ error: 'missing_refresh_token' })
    }

    const { accessToken } = await authService.refresh(refreshToken)

    return res.json({ accessToken })
  } catch (err) {
    next(err)
  }
}

export async function logout(req, res) {
  res.clearCookie('refreshToken')
  return res.json({ message: 'logged_out' })
}

export async function me(req, res) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id }
    })

    if (!user) {
      return res.status(404).json({ error: 'not_found' })
    }

    return res.json({
      id: user.id,
      email: user.email,
      name: user.name,
      plan: user.plan
    })
  } catch (err) {
    return res.status(500).json({ error: 'internal_error' })
  }
}
