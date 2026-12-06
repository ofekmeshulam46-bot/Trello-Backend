
export function validateGroups(groups) {
    if (!Array.isArray(groups)) {
        return 'Groups must be an array'
    }

    const groupIds = new Set()
    const taskIds = new Set()

    for (const group of groups) {
        if (!group || typeof group !== 'object') {
            return 'Invalid group'
        }

        if (typeof group.id !== 'string' || !group.id.trim()) {
            return 'Group ID is required'
        }

        if (groupIds.has(group.id)) {
            return 'Duplicate group ID'
        }

        groupIds.add(group.id)

        if (
            typeof group.title !== 'string' ||
            !group.title.trim()
        ) {
            return 'Group title is required'
        }

        if (!Array.isArray(group.tasks)) {
            return 'Tasks must be an array'
        }

        for (const task of group.tasks) {
            if (!task || typeof task !== 'object') {
                return 'Invalid task'
            }

            if (typeof task.id !== 'string' || !task.id.trim()) {
                return 'Task ID is required'
            }

            if (taskIds.has(task.id)) {
                return 'Duplicate task ID'
            }

            taskIds.add(task.id)

            if (
                typeof task.title !== 'string' ||
                !task.title.trim()
            ) {
                return 'Task title is required'
            }
        }
    }

    return null
}
