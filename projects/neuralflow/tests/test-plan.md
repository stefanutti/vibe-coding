# NeuralFlow Test Plan

## HTML Structure Checks

- [ ] Hero section exists (headline, subheadline, CTA button)
- [ ] Features grid section exists (at least one feature card)
- [ ] Pricing table section exists (at least one pricing tier)
- [ ] Contact form exists with name, email, message fields and submit button

## API Endpoint Checks

- [ ] GET /api/features — returns 200 with array of feature objects (id, name, description, icon)
- [ ] GET /api/pricing — returns 200 with array of pricing tier objects (id, name, price, features[], cta)
- [ ] POST /api/contact — accepts {name, email, message}, returns {success: true, message: "..."}
- [ ] GET / — serves src/index.html

## Integration Checks

- [ ] Contact form action/JS references POST /api/contact
- [ ] Features section fetches or references /api/features
- [ ] Pricing section fetches or references /api/pricing
- [ ] JS fetch calls match server-defined routes exactly

## Error Handling Checks

- [ ] POST /api/contact handles missing fields gracefully
- [ ] Server returns appropriate status codes (200, 400, 404, 500)
- [ ] Frontend handles API errors without crashing
