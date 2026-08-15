# Premium Property Hub

Build a modern premium real estate homepage inspired by SeLoger, Zillow, Bien'ici and Airbnb. The application must look production-ready, clean, elegant, responsive and highly polished.

## Tech Stack

- React

- TypeScript

- TailwindCSS

- Shadcn/UI

- Framer Motion

- Lucide Icons

- React Router

- Mapbox GL JS

- React Hook Form

- Zod Validation

Design everything using reusable components.

The code should be modular and scalable.

No placeholder ugly design.

The website must feel like a premium SaaS application.

--------------------------------------------------

GENERAL DESIGN

Use a modern minimal UI.

Primary color:

#E30613

Secondary:

White

Background:

#FAFAFA

Text:

#202124

Cards:

white

rounded-xl

soft shadow

Buttons:

rounded-full

Large spacing.

Glassmorphism where appropriate.

Smooth animations.

Hover effects everywhere.

Responsive for:

Desktop

Tablet

Mobile

--------------------------------------------------

HEADER

Sticky navigation bar.

Transparent at top.

White background after scrolling.

Logo on left.

Navigation links:

Acheter

Louer

Construire

Bureaux & Commerces

Emprunter

Déménager

Vendre

Right side:

Notification icon

Favorites

Login button

Register button

Avatar if authenticated.

Large red rounded button

"+ Déposer une annonce"

Dropdown account menu after login.

--------------------------------------------------

AUTHENTICATION

Create beautiful UI for:

Login

Register

Forgot password

Continue with Google

Continue with Facebook

Remember me

Password visibility toggle

Validation

Error messages

Beautiful authentication modal.

--------------------------------------------------

HERO SECTION

Full width.

Modern real estate background image.

Dark overlay.

Large title

"Votre futur logement commence ici"

Subtitle

Search over thousands of properties across Tunisia.

Animated search box.

--------------------------------------------------

ADVANCED SEARCH BAR

Very premium search component.

Tabs

Acheter

Louer

Neuf

Terrain

Search field

City

Neighborhood

Postal code

Property type dropdown

Appartement

Maison

Villa

Studio

Terrain

Local commercial

Price slider

Min price

Max price

Surface

Rooms

Bathrooms

Parking

Pool

Garden

Elevator

Furnished

Energy class

Search button.

Filters button opens advanced filter drawer.

--------------------------------------------------

MAPBOX SECTION

Integrate Mapbox.

Modern full interactive map.

Property markers.

Marker clustering.

Hover marker -> preview card.

Click marker -> property popup.

Popup contains:

Photo

Price

Title

Surface

Rooms

Favorite button

Open property

Map should synchronize with property list.

Split layout:

Left:

Property cards

Right:

Mapbox map

Infinite scrolling.

--------------------------------------------------

FEATURED PROPERTIES

Beautiful cards.

Large image.

Gallery indicator.

Favorite button.

Agency logo.

Verified badge.

Price

Location

Surface

Rooms

Bathrooms

Energy class

Published date

Small map preview.

CTA:

Voir le détail

--------------------------------------------------

PROPERTY CARD DESIGN

Modern card similar to SeLoger.

Image slider.

Gradient overlay.

Premium shadows.

Smooth hover animation.

Icons.

Quick actions.

--------------------------------------------------

POPULAR CITIES

Large cards.

Paris

Marseille

Lyon

Nice

Toulouse

Each card shows:

background image

number of listings

Explore button

--------------------------------------------------

PROPERTY TYPES

Grid

Appartement

Maison

Villa

Terrain

Commerce

Bureau

Each category has beautiful icon.

--------------------------------------------------

SERVICES SECTION

Three cards

Buy

Rent

Sell

Nice illustrations.

--------------------------------------------------

WHY CHOOSE US

Statistics

50k+

Properties

20k+

Clients

100+

Agencies

98%

Customer satisfaction

Animated counters.

--------------------------------------------------

LATEST ARTICLES

Real estate blog.

Modern cards.

Large image.

Category badge.

Reading time.

--------------------------------------------------

REAL ESTATE AGENCIES

Carousel.

Agency logo.

Rating.

Properties count.

--------------------------------------------------

TESTIMONIALS

Carousel.

Avatar.

Stars.

Review.

--------------------------------------------------

MOBILE APP SECTION

Modern iPhone mockup.

App Store button.

Google Play button.

--------------------------------------------------

NEWSLETTER

Beautiful CTA.

Email field.

Subscribe button.

--------------------------------------------------

FOOTER

Large premium footer.

Columns

Company

Properties

Support

Legal

Contact

Social media icons.

--------------------------------------------------

PROPERTY QUICK PREVIEW

Clicking a card opens a beautiful side drawer.

Contains

Gallery

Price

Description

Amenities

Agent

Map

Contact buttons

--------------------------------------------------

FAVORITES

Heart button.

Save property.

Persistent local state.

--------------------------------------------------

NOTIFICATIONS

Notification bell.

Dropdown.

Recent activities.

--------------------------------------------------

ACCOUNT MENU

Profile

Favorites

Reservations

Messages

Settings

Logout

--------------------------------------------------

MICRO INTERACTIONS

Framer Motion everywhere.

Fade

Slide

Scale

Hover

Smooth transitions.

--------------------------------------------------

LOADING

Beautiful skeleton loaders.

Lazy loading.

--------------------------------------------------

EMPTY STATES

Premium illustrations.

--------------------------------------------------

404 PAGE

Beautiful illustration.

Back home button.

--------------------------------------------------

ACCESSIBILITY

Keyboard navigation.

ARIA labels.

Proper focus.

--------------------------------------------------

SEO

Meta title

Description

Open Graph

Structured Data

--------------------------------------------------

MAPBOX

Use Mapbox GL JS.

Create a reusable Map component.

Dark and Light mode support.

Property markers.

Popup cards.

Cluster markers.

Fit bounds.

Locate user.

Zoom controls.

Fullscreen.

Navigation controls.

--------------------------------------------------

LOGIN EXPERIENCE

Guest users can:

Search properties

View listings

Open property

Guests cannot:

Save favorites

Contact agencies

Book visits

Publish properties

When clicking these actions, open Login Modal.

--------------------------------------------------

VISUAL STYLE

Inspired by:

SeLoger

Bien'ici

Airbnb

Zillow

Modern Apple UI

Stripe

Linear

Use premium typography.

Rounded interfaces.

Large images.

Soft shadows.

High-end spacing.

Everything should look production-ready.

No lorem ipsum.

Use realistic property data.

Generate around 20 sample properties with realistic photos, addresses, prices, coordinates for Mapbox, agencies, and amenities.

The final result should feel like a real commercial real estate platform ready for production.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/a21db4d5-ca79-4faf-ae73-0ade542da337).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
