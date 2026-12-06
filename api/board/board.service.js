
import { ObjectId } from 'mongodb'
import { dbService } from '../../services/db.service.js'
import { logger } from '../../services/logger.service.js'

export const boardService = {
    query,
    getById,
    add,
    update,
    remove,
}


async function query(filterBy = { txt: '' }) {
    try {
        const criteria = _buildCriteria(filterBy)

        const collection = await dbService.getCollection('board')

        const boards = await collection.find(criteria).toArray()

        return boards
    } catch (err) {
        logger.error('Cannot find boards', err)
        throw err
    }
}


async function getById(boardId) {
    try {
        const criteria = {
            _id: ObjectId.createFromHexString(boardId)
        }

        const collection = await dbService.getCollection('board')

        const board = await collection.findOne(criteria)

        return board
    } catch (err) {
        logger.error(`Cannot find board ${boardId}`, err)
        throw err
    }
}

async function add(board) {
    try {
        const collection = await dbService.getCollection('board')

        await collection.insertOne(board)

        return board
    } catch (err) {
        logger.error('Cannot add board', err)
        throw err
    }
}


async function update(board) {
    try {
        const { _id, ...boardToSave } = board

        const criteria = {
            _id: ObjectId.createFromHexString(_id)
        }

        const collection = await dbService.getCollection('board')

        const updatedBoard = await collection.findOneAndUpdate(
            criteria,
            { $set: boardToSave },
            { returnDocument: 'after' }
        )

        if (!updatedBoard) {
            throw new Error('Board not found')
        }

        return updatedBoard

    } catch (err) {
        logger.error('Cannot update board', err)
        throw err
    }
}

async function remove(boardId) {
    try {
        const criteria = {
            _id: ObjectId.createFromHexString(boardId)
        }

        const collection = await dbService.getCollection('board')

        const result = await collection.deleteOne(criteria)

        if (!result.deletedCount) {
            throw new Error('Board not found')
        }

        return boardId
    } catch (err) {
        logger.error('Cannot remove board', err)
        throw err
    }
}


function _buildCriteria(filterBy) {
    const criteria = {}

    if (!filterBy.userId) {
    throw new Error('User ID is required')
}

criteria.$or = [
    { 'createdBy._id': filterBy.userId },
    { 'members._id': filterBy.userId }
]

    if (typeof filterBy.txt === 'string' && filterBy.txt.trim()) {
        const txt = filterBy.txt.trim()
            .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

        criteria.title = {
            $regex: txt,
            $options: 'i'
        }
    }

    return criteria
}
