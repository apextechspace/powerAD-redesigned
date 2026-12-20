# AdVia

AdVia is a product of PowerAD International.

Responsive UI prototype for an outdoor advertising marketplace. This project contains standalone sample flows. It has no connection to live accounts, inventory, payments or bookings.

## Run locally

Use `python3 -m http.server 8080 --directory public` and open http://localhost:8080/. No build step or environment secrets are needed.

## Explore

- Open the marketplace and select **Tour sites** for a guided tour of the Abuja sample locations.
- Choose a second listing to compare shortlisted sites.
- Select **Sign in** and choose a sample advertiser, billboard owner, service provider, regulator or admin workspace. No credentials are required.
- The shortlist and theme preference are local to the current browser.

## Deployment

Import the repository root as a standalone static Vercel project. The configuration serves only `public/`. Search indexing is discouraged. Access to an unrestricted deployment is available to anyone with the link.

The map uses locally rendered extracts with data from OpenStreetMap via OpenFreeMap and OpenMapTiles. See [credits](public/assets/streets/credits.txt). All map pins and example placements are illustrative.
