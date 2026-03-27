"use client";

import React, { useState, useMemo } from 'react';
import seatsData from './seats.json';
import styles from './ticket.module.css';

export default function TicketPage() {
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);

  const groupedSeats = useMemo(() => {
    const groups: Record<string, typeof seatsData> = {};
    seatsData.forEach(seat => {
      if (!groups[seat.row]) groups[seat.row] = [];
      groups[seat.row].push(seat);
    });
    return Object.values(groups);
  }, []);

  const handleSeatClick = (seat: typeof seatsData[0]) => {
    if (seat.status === 'booked') return;
    
    // Add vibration on mobile for tactile feedback
    if (typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
      window.navigator.vibrate(50);
    }

    setSelectedSeats(prev => 
      prev.includes(seat.id)
        ? prev.filter(id => id !== seat.id)
        : [...prev, seat.id]
    );
  };

  const totalPrice = useMemo(() => {
    return selectedSeats.reduce((sum, id) => {
      const seat = seatsData.find(s => s.id === id);
      return sum + (seat?.price || 0);
    }, 0);
  }, [selectedSeats]);

  const getSeatClass = (seat: typeof seatsData[0], isSelected: boolean) => {
    if (seat.status === 'booked') return styles.seatBooked;
    if (isSelected) return styles.seatSelected;
    if (seat.category === 'vip') return styles.seatVip;
    return styles.seatAvailable;
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Select Your Seats</h1>
        <p className={styles.subtitle}>Avengers: Endgame • 7:30 PM • IMAX 3D</p>
      </div>

      <div className={styles.screenContainer}>
        <div className={styles.screen}></div>
        <div className={styles.screenText}>Screen</div>
      </div>

      <div className={styles.scrollArea}>
        <div className={styles.seatingGrid}>
          {groupedSeats.map((rowSeats, rowIndex) => (
            <div key={rowIndex} className={styles.row}>
              <div className={styles.rowLabel}>{rowSeats[0].row}</div>
              <div className={styles.seatsGroup}>
                {rowSeats.map((seat, seatIndex) => {
                  const isSelected = selectedSeats.includes(seat.id);
                  const isAisle = seat.number === 5 || seat.number === 15;
                  
                  return (
                    <div
                      key={seat.id}
                      className={`
                        ${styles.seat} 
                        ${getSeatClass(seat, isSelected)} 
                        ${isAisle ? styles.aisleRight : ''}
                      `}
                      onClick={() => handleSeatClick(seat)}
                      title={`${seat.id} - $${seat.price} (${seat.category})`}
                    >
                      {seat.number}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.legend}>
        <div className={styles.legendItem}>
          <div className={`${styles.legendBox} ${styles.seatAvailable}`}></div>
          <span>Available</span>
        </div>
        <div className={styles.legendItem}>
          <div className={`${styles.legendBox} ${styles.seatVip}`}></div>
          <span>VIP ($25)</span>
        </div>
        <div className={styles.legendItem}>
          <div className={`${styles.legendBox} ${styles.seatSelected}`}></div>
          <span>Selected</span>
        </div>
        <div className={styles.legendItem}>
          <div className={`${styles.legendBox} ${styles.seatBooked}`}></div>
          <span>Booked</span>
        </div>
      </div>

      <div className={`${styles.bottomBar} ${selectedSeats.length > 0 ? styles.bottomBarVisible : ''}`}>
        <div className={styles.totalInfo}>
          <span className={styles.totalLabel}>Total Price ({selectedSeats.length} seats)</span>
          <span className={styles.totalPrice}>${totalPrice.toFixed(2)}</span>
          <div className={styles.selectedSeatsList}>
            {selectedSeats.join(', ')}
          </div>
        </div>
        <button className={styles.checkoutBtn}>
          Checkout
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </button>
      </div>
    </div>
  );
}