'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import { Product } from '@/lib/airtable'

export interface CartItem extends Product {
  quantity: number
  selectedColour?: string
}

interface CartContextType {
  cart: CartItem[]
  /** False until the cart has been read from localStorage after mount. */
  isLoaded: boolean
  addToCart: (product: Product, selectedColour?: string, quantity?: number) => void
  removeFromCart: (productId: string, selectedColour?: string) => void
  updateQuantity: (productId: string, quantity: number, selectedColour?: string) => void
  clearCart: () => void
  getTotalItems: () => number
  getTotalPrice: () => number
  getTotalShipping: () => number
  hasEstimateOnArrival: () => boolean
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([])
  const [isLoaded, setIsLoaded] = useState(false)

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('cart')
    if (savedCart) {
      setCart(JSON.parse(savedCart))
    }
    setIsLoaded(true)
  }, [])

  // Save cart to localStorage whenever it changes (skip until loaded, so the
  // initial empty render can't wipe a saved cart).
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('cart', JSON.stringify(cart))
    }
  }, [cart, isLoaded])

  const addToCart = (product: Product, selectedColour?: string, quantity: number = 1) => {
    const minOrder = product.minOrder && product.minOrder > 1 ? product.minOrder : 1
    setCart((prevCart) => {
      const existingItem = prevCart.find(
        (item) => item.id === product.id && item.selectedColour === selectedColour
      )
      if (existingItem) {
        return prevCart.map((item) =>
          item.id === product.id && item.selectedColour === selectedColour
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      }
      // New line items must meet the product's minimum order quantity.
      return [...prevCart, { ...product, quantity: Math.max(quantity, minOrder), selectedColour }]
    })
  }

  const removeFromCart = (productId: string, selectedColour?: string) => {
    setCart((prevCart) =>
      prevCart.filter((item) => !(item.id === productId && item.selectedColour === selectedColour))
    )
  }

  const updateQuantity = (productId: string, quantity: number, selectedColour?: string) => {
    setCart((prevCart) => {
      const item = prevCart.find((i) => i.id === productId && i.selectedColour === selectedColour)
      const minOrder = item?.minOrder && item.minOrder > 1 ? item.minOrder : 1
      // Dropping below the minimum order removes the item rather than leaving a disallowed quantity.
      if (quantity < minOrder) {
        return prevCart.filter((i) => !(i.id === productId && i.selectedColour === selectedColour))
      }
      return prevCart.map((i) =>
        i.id === productId && i.selectedColour === selectedColour ? { ...i, quantity } : i
      )
    })
  }

  const clearCart = () => {
    setCart([])
  }

  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0)
  }

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0)
  }

  const getTotalShipping = () => {
    return cart.reduce((total, item) => {
      // Case-insensitive check for "Includes Shipping"
      if (item.includeShip?.toLowerCase().includes('includes shipping') && item.shipping) {
        return total + (item.shipping * item.quantity)
      }
      return total
    }, 0)
  }

  const hasEstimateOnArrival = () => {
    // Case-insensitive check for "Shipping Estimate on arrival"
    return cart.some((item) => item.includeShip?.toLowerCase().includes('estimate'))
  }

  return (
    <CartContext.Provider
      value={{
        cart,
        isLoaded,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getTotalItems,
        getTotalPrice,
        getTotalShipping,
        hasEstimateOnArrival,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}

