import express from 'express'
const router = express.Router()

// Get user wishlist
router.get('/:userId', async (req, res) => {
  try {
    // TODO: Fetch wishlist from database
    res.json({ items: [] })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Add to wishlist
router.post('/:userId/add/:bikeId', async (req, res) => {
  try {
    // TODO: Add bike to user's wishlist
    res.json({ message: 'Added to wishlist' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Remove from wishlist
router.delete('/:userId/remove/:bikeId', async (req, res) => {
  try {
    // TODO: Remove bike from user's wishlist
    res.json({ message: 'Removed from wishlist' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Clear wishlist
router.delete('/:userId', async (req, res) => {
  try {
    // TODO: Clear entire wishlist
    res.json({ message: 'Wishlist cleared' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

export default router
