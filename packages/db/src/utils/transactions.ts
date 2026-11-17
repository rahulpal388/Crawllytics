

import mongoose, { ClientSession } from "mongoose";


export async function withTransaction<T>(callback: (session: ClientSession) => Promise<T>) {

    const session = await mongoose.startSession()

    try {
        let result!: T;
        await session.withTransaction(async () => {
            result = await callback(session)
        })
        return result

    } catch (err) {
        throw err
    } finally {
        session.endSession()
    }
}



