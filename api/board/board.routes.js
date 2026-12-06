
import express from 'express'
import { ObjectId } from 'mongodb'
import { requireAuth } from '../../middlewares/requireAuth.middleware.js'

import {
    getBoards,
    getBoardById,
    addBoard,
    updateBoard,
    removeBoard
} from './board.controller.js'

import { boardService } from './board.service.js'

const router = express.Router()

function validateBoardId(req, res, next) {
    const boardId = req.params.id

    if (!ObjectId.isValid(boardId)) {
        return res.status(400).json({
            err: 'Invalid board ID'
        })
    }

    next()
}


async function requireBoardAccess(req, res, next) {
    try {
        const board = await boardService.getById(req.params.id)

        if (!board) {
            return res.status(404).json({
                err: 'Board not found'
            })
        }

        const userId = req.loggedinUser?._id

        if (!userId) {
            return res.status(401).json({
                err: 'Not authenticated'
            })
        }

        const isOwner = board.createdBy?._id === userId

        const isMember = board.members?.some(
            member => member._id === userId
        )

        if (!isOwner && !isMember) {
            return res.status(403).json({
                err: 'Access denied'
            })
        }

        req.board = board
        next()

    } catch (err) {
        console.error('Failed to check board access:', err)

        res.status(500).json({
            err: 'Failed to check board access'
        })
    }
}

function requireBoardOwner(req, res, next) {
    if (req.board.createdBy?._id !== req.loggedinUser._id) {
        return res.status(403).json({
            err: 'Only the board owner can perform this action'
        })
    }

    next()
}



router.get('/', requireAuth, getBoards)

router.get('/:id',
    requireAuth,
    validateBoardId,
    requireBoardAccess,
    getBoardById
)

router.post('/', requireAuth, addBoard)

router.put('/:id',
    requireAuth,
    validateBoardId,
    requireBoardAccess,
    updateBoard
)

router.delete('/:id',
    requireAuth,
    validateBoardId,
    requireBoardAccess,
    requireBoardOwner,
    removeBoard
)


export const boardRoutes = router
