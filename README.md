# DriveEasy - Vehicle Rental Platform

A simple web-based vehicle rental system built for the **CSE 326 CA** project (B.Tech CSE, Lovely Professional University).

Users can browse cars, bikes and scooters, check availability, pick rental dates and book online. The admin can manage the fleet and see booking statistics.

**Live demo:** https://driveeazy.netlify.app/
**Video Demo:** https://youtu.be/OZB62jmqSxM

## Features

- **Browse and filter** vehicles by type (Car, Bike, Scooter) with price per day
- **Availability check** that blocks double bookings for overlapping dates
- **Booking form** with validation (name, phone number, dates) and a live price estimate
- **My Bookings** table with status: Upcoming, Ongoing, Completed or Cancelled, and a cancel option
- **Admin dashboard** showing active bookings, total revenue and vehicles available
- **Fleet management**: add new vehicles and send vehicles for maintenance
- **Data saved in the browser** (Local Storage), so bookings stay after a refresh

## Technologies

Only HTML, CSS and JavaScript (no libraries or frameworks).

| Language | Topics used |
|---|---|
| HTML | Semantic tags, forms and input types, tables, SVG logo, iframe map, SEO meta tags |
| CSS | Variables, Flexbox, Grid, pseudo-classes and pseudo-elements, attribute selectors, animation, transitions, media queries |
| JavaScript | Arrays and objects, `filter` / `map` / `some` / `reduce`, DOM and events, regular expressions, Date object, Local Storage and Session Storage, `try/catch` |

## Project structure

```
index.html   - page structure (header, sections, forms, tables)
style.css    - design, layout and animation
script.js    - data, validation, booking logic and storage
README.md    - project description
```

## How to run

1. Download or clone this repository.
2. Open `index.html` in any web browser.

No installation is needed.

## How it works

1. The vehicle list is an array of objects in `script.js`.
2. The user picks a vehicle and dates. The page checks the inputs with regular expressions and date comparisons.
3. `isFree()` checks that no active booking overlaps the chosen dates for that vehicle.
4. A confirmed booking is saved in Local Storage and shown in the bookings table.
5. The admin section reads the same data to show totals and manage vehicles.

## Limitations and future scope

- No real login, online payment or server database (data lives in the user's browser)
- Customer reviews and email notifications can be added later
- A backend and database would allow many users to share the same bookings

## Author

**Vedant Singh**
B.Tech CSE, Lovely Professional University
CSE 326 CA Project
