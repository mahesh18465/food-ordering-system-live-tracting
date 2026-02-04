import User from "./models/user.model.js"
import Message from "./models/message.model.js"

export const socketHandler = (io) => {
  io.on('connection', (socket) => {
    console.log(socket.id)
    socket.on('identity', async ({ userId }) => {
      try {
        const user = await User.findByIdAndUpdate(userId, {
          socketId: socket.id, isOnline: true
        }, { new: true })
      } catch (error) {
        console.log(error)
      }
    })


    socket.on('updateLocation', async ({ latitude, longitude, userId }) => {
      try {
        const user = await User.findByIdAndUpdate(userId, {
          location: {
            type: 'Point',
            coordinates: [longitude, latitude]
          },
          isOnline: true,
          socketId: socket.id
        })

        if (user) {
          io.emit('updateDeliveryLocation',{
            deliveryBoyId:userId,
            latitude,
            longitude
          })
        }


      } catch (error) {
          console.log('updateDeliveryLocation error')
      }
    })
    
    // Support chat functionality
    socket.on('join-support-room', ({ orderId, userId }) => {
      socket.join(`support-${orderId}`);
      console.log(`User ${userId} joined support room for order ${orderId}`);
    });
    
    socket.on('join-room', (roomId) => {
      console.log('Joined room:', roomId);
      socket.join(roomId);
    });

    socket.on('send-message', async (messageData) => {
      try {
        const { roomId, text, senderId, time } = messageData;
        const newMessage = new Message({
          roomId,
          text,
          senderId,
          time
        });
        await newMessage.save();
        io.to(roomId).emit('send-message', { ...messageData, _id: newMessage._id });
        console.log(`Message sent to room ${roomId}: ${text}`);
      } catch (error) {
        console.error('Socket send-message error:', error);
      }
    });

    socket.on('support-message', async (messageData) => {
      // Compatibility handler or removed if not needed by reference
    });




    socket.on('disconnect', async () => {
      try {

        await User.findOneAndUpdate({ socketId: socket.id }, {
          socketId: null,
          isOnline: false
        })
      } catch (error) {
        console.log(error)
      }

    })
  })
}