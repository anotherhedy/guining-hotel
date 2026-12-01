import Room101 from './Room101'
import Room102 from './Room102'
import Room103 from './Room103'
import Room201 from './Room201'
import Room202 from './Room202'
import Room203 from './Room203'

const roomComponents = {
  '101': Room101,
  '102': Room102,
  '103': Room103,
  '201': Room201,
  '202': Room202,
  '203': Room203,
}

export default function RoomManager({ roomId, ...roomProps }) {
  const Room = roomComponents[roomId]
  if (!Room) return <main className="hotel-room-view">未知房间</main>

  return (
    <main className="hotel-room-view">
      <div className="hotel-scene-viewport">
        <div className="hotel-scene" data-room={roomId}>
          <Room key={roomId} {...roomProps} />
        </div>
      </div>
      <p className="hotel-scene-hint"><span aria-hidden="true" />点击物件查验</p>
    </main>
  )
}
