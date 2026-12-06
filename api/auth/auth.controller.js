
import { authService } from './auth.service.js'
import { logger } from '../../services/logger.service.js'

const isProduction = process.env.NODE_ENV === 'production'

const cookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/',
}

export async function login(req, res) {
    const { username, password } = req.body

    try {
        const user = await authService.login(username, password)
        const loginToken = authService.getLoginToken(user)

        logger.info('User login: ' + username)

        res.cookie('loginToken', loginToken, cookieOptions)
        res.json(user)
    } catch (err) {
        logger.error('Failed to Login ' + err)
        res.status(401).send({ err: 'Failed to Login' })
    }
}

export async function signup(req, res) {
    try {
        const credentials = req.body

        await authService.signup(credentials)

        const user = await authService.login(
            credentials.username,
            credentials.password
        )

        logger.info('User signup: ' + credentials.username)

        const loginToken = authService.getLoginToken(user)

        res.cookie('loginToken', loginToken, cookieOptions)
        res.json(user)
    } catch (err) {
        logger.error('Failed to signup ' + err)
        res.status(400).send({ err: 'Failed to signup' })
    }
}

export async function logout(req, res) {
    try {
        res.clearCookie('loginToken', cookieOptions)
        res.send({ msg: 'Logged out successfully' })
    } catch (err) {
        res.status(400).send({ err: 'Failed to logout' })
    }
}
