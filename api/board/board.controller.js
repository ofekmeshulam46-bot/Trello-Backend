import { logger } from '../../services/logger.service.js'
import { boardService } from './board.service.js'
import { validateGroups } from './board.validation.js'


export async function getBoards(req, res) {
    try {
        const filterBy = {
            txt: req.query.txt || '',
            userId: req.loggedinUser._id
        }

        const boards = await boardService.query(filterBy)

        res.json(boards)
    } catch (err) {
        logger.error('Failed to get boards', err)
        res.status(500).send({ err: 'Failed to get boards' })
    }
}

export async function getBoardById(req, res) {
    try {
        const boardId = req.params.id

        const board = await boardService.getById(boardId)

        if (!board) {
            return res.status(404).send({
                err: 'Board not found'
            })
        }

        res.json(board)
    } catch (err) {
        logger.error('Failed to get board', err)
        res.status(500).send({ err: 'Failed to get board' })
    }
}


export async function addBoard(req, res) {
    try {
        const title = req.body?.title

        if (typeof title !== 'string' || !title.trim()) {
            return res.status(400).json({
                err: 'Board title is required'
            })
        }

        const { loggedinUser } = req

        const creator = {
            _id: loggedinUser._id,
            fullname: loggedinUser.fullname
        }

        const board = {
            title: title.trim(),
            isStarred: false,
            archivedAt: null,
            createdAt: Date.now(),
            createdBy: creator,
            style: {},
            labels: [],
            members: [creator],
            groups: [],
            activities: []
        }

        const addedBoard = await boardService.add(board)

        res.status(201).json(addedBoard)

    } catch (err) {
        logger.error('Failed to add board', err)
        res.status(500).json({
            err: 'Failed to add board'
        })
    }
}


export async function updateBoard(req, res) {
    try {
        const boardId = req.params.id

        const existingBoard = await boardService.getById(boardId)

        if (!existingBoard) {
            return res.status(404).json({
                err: 'Board not found'
            })
        }

        const allowedFields = [
            'title',
            'isStarred',
            'archivedAt',
            'style',
            'labels',
            'members',
            'groups',
            'activities'
        ]

        const board = {
            _id: boardId
        }

        for (const field of allowedFields) {
            if (Object.hasOwn(req.body || {}, field)) {
                board[field] = req.body[field]
            }
        }

        if (Object.hasOwn(board, 'members')) {
            const existingMembers = existingBoard.members || []
            const ownerId = String(existingBoard.createdBy?._id)

            if (!Array.isArray(board.members)) {
                return res.status(400).json({
                    err: 'Members must be an array'
                })
            }

            if (board.members.some(member =>
                !member ||
                typeof member._id !== 'string' ||
                !member._id.trim()
            )) {
                return res.status(400).json({
                    err: 'Invalid board member'
                })
            }

            const memberIds = board.members.map(
                member => String(member._id)
            )

            if (new Set(memberIds).size !== memberIds.length) {
                return res.status(400).json({
                    err: 'Duplicate board members are not allowed'
                })
            }

            const existingMemberIds = existingMembers
                .map(member => String(member._id))
                .sort()

            const membershipChanged =
                JSON.stringify([...memberIds].sort()) !==
                JSON.stringify(existingMemberIds)

            if (!membershipChanged) {
                delete board.members
            }

            if (membershipChanged) {
                if (ownerId !== String(req.loggedinUser._id)) {
                    return res.status(403).json({
                        err: 'Only the board owner can change board members'
                    })
                }

                if (!memberIds.includes(ownerId)) {
                    return res.status(400).json({
                        err: 'The board owner cannot be removed'
                    })
                }
            }
        }

        if (Object.hasOwn(board, 'title')) {
            if (
                typeof board.title !== 'string' ||
                !board.title.trim()
            ) {
                return res.status(400).json({
                    err: 'Board title is required'
                })
            }

            board.title = board.title.trim()
        }

        const updatedBoard = await boardService.update(board)
        if (Object.hasOwn(board, 'groups')) {
            const error = validateGroups(board.groups)

            if (error) {
                return res.status(400).json({
                    err: error
                })
            }
        }

        res.json(updatedBoard)

    } catch (err) {
        logger.error('Failed to update board', err)

        res.status(500).json({
            err: 'Failed to update board'
        })
    }
}



export async function removeBoard(req, res) {
    try {
        const boardId = req.params.id

        const board = await boardService.getById(boardId)

        if (!board) {
            return res.status(404).send({
                err: 'Board not found'
            })
        }

        const removedId = await boardService.remove(boardId)

        res.json(removedId)
    } catch (err) {
        logger.error('Failed to remove board', err)
        res.status(500).send({ err: 'Failed to remove board' })
    }
}