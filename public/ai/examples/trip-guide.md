# Example: a trip guide with search and a filter

A one-page app for personal use: the places of one trip, filtered by kind
and searched by name or area. The data is in the page, so the app works as a `.pwapp` file with no
host and no account. Tested with `@pwfabric/cli` 5.4.0 and Foundation 4.4.3.

## Make it

1. `npx -y @pwfabric/cli@5.4.0 create trip-guide`
2. Replace `app/surfaces/home.receipt.json` with the file below.
3. Set `title` in `app/plan.json` and the link label in
   `app/definitions/navigation.json`.
4. Validate, build, package and run, as <https://pwfabric.com/ai/cli.md> says.

## app/surfaces/home.receipt.json

```json
{
  "title": "Lisbon in three days",
  "blocks": [
    {
      "id": "page",
      "type": "section",
      "props": {
        "paddingY": 32,
        "gap": 20
      },
      "children": [
        {
          "id": "title",
          "type": "heading",
          "props": {
            "text": "Lisbon in three days",
            "level": "h1"
          }
        },
        {
          "id": "intro",
          "type": "text",
          "props": {
            "content": "Places we want to see, by kind. Tap a kind or search by name."
          }
        },
        {
          "id": "search",
          "type": "input",
          "props": {
            "type": "search",
            "name": "q",
            "label": "Search places",
            "placeholder": "A name, like tram",
            "stateKey": "q",
            "value": "{{state.q}}",
            "leadingIcon": "search"
          }
        },
        {
          "id": "filter",
          "type": "segmented-control",
          "props": {
            "name": "category",
            "label": "Kind",
            "hideLabel": true,
            "stateKey": "category",
            "value": "{{state.category}}",
            "wrap": true,
            "options": [
              {
                "label": "All",
                "value": ""
              },
              {
                "label": "Sights",
                "value": "Sights"
              },
              {
                "label": "Food",
                "value": "Food"
              },
              {
                "label": "Walks",
                "value": "Walks"
              },
              {
                "label": "Views",
                "value": "Views"
              }
            ]
          }
        },
        {
          "id": "items",
          "type": "container",
          "repeat": "{{entries}}",
          "props": {
            "direction": "column",
            "gap": 14,
            "padding": 0
          },
          "repeatEmpty": [
            {
              "id": "items-empty",
              "type": "text",
              "props": {
                "content": "No place matches your search."
              }
            }
          ],
          "children": [
            {
              "id": "row",
              "type": "container",
              "props": {
                "direction": "row",
                "gap": 12,
                "padding": 0,
                "align": "start",
                "justify": "between",
                "keepRow": true
              },
              "children": [
                {
                  "id": "row-text",
                  "type": "container",
                  "style": {
                    "flex": "1 1 0",
                    "minWidth": "0"
                  },
                  "props": {
                    "direction": "column",
                    "gap": 2,
                    "padding": 0
                  },
                  "children": [
                    {
                      "id": "row-name",
                      "type": "text",
                      "props": {
                        "content": "{{item.name}}",
                        "fontWeight": "semibold"
                      }
                    },
                    {
                      "id": "row-second",
                      "type": "text",
                      "props": {
                        "content": "{{item.area}} · {{item.note}}",
                        "fontSize": 14
                      }
                    }
                  ]
                },
                {
                  "id": "row-right",
                  "type": "text",
                  "props": {
                    "content": "{{item.day}}",
                    "fontSize": 14,
                    "fontWeight": "medium"
                  },
                  "style": {
                    "flex": "0 0 auto"
                  }
                }
              ]
            }
          ]
        }
      ]
    }
  ],
  "capabilities": [
    {
      "capability": "platform/persistence",
      "config": {
        "initialState": {
          "q": "",
          "category": ""
        },
        "urlState": [
          "q",
          "category"
        ],
        "dataSources": [
          {
            "id": "entries",
            "kind": "static",
            "staticData": [
              {
                "name": "Belém Tower",
                "area": "Belém",
                "note": "Go early, queue is short before 10",
                "category": "Sights",
                "day": "Day 1",
                "order": 1
              },
              {
                "name": "Jerónimos Monastery",
                "area": "Belém",
                "note": "Cloister ticket online",
                "category": "Sights",
                "day": "Day 1",
                "order": 2
              },
              {
                "name": "Pastéis de Belém",
                "area": "Belém",
                "note": "Custard tarts, eat them warm",
                "category": "Food",
                "day": "Day 1",
                "order": 3
              },
              {
                "name": "Tram 28",
                "area": "Graça",
                "note": "Board at Martim Moniz",
                "category": "Sights",
                "day": "Day 2",
                "order": 4
              },
              {
                "name": "Alfama lanes",
                "area": "Alfama",
                "note": "Walk down from the castle",
                "category": "Walks",
                "day": "Day 2",
                "order": 5
              },
              {
                "name": "Miradouro da Senhora do Monte",
                "area": "Graça",
                "note": "Best at sunset",
                "category": "Views",
                "day": "Day 2",
                "order": 6
              },
              {
                "name": "Time Out Market",
                "area": "Cais do Sodré",
                "note": "Dinner, many stalls",
                "category": "Food",
                "day": "Day 2",
                "order": 7
              },
              {
                "name": "LX Factory",
                "area": "Alcântara",
                "note": "Bookshop and Sunday market",
                "category": "Walks",
                "day": "Day 3",
                "order": 8
              },
              {
                "name": "Miradouro de Santa Luzia",
                "area": "Alfama",
                "note": "Tiles and a view of the river",
                "category": "Views",
                "day": "Day 3",
                "order": 9
              },
              {
                "name": "Gulbenkian Museum",
                "area": "Avenidas Novas",
                "note": "Garden is free",
                "category": "Sights",
                "day": "Day 3",
                "order": 10
              },
              {
                "name": "Cervejaria Ramiro",
                "area": "Intendente",
                "note": "Seafood, book ahead",
                "category": "Food",
                "day": "Day 3",
                "order": 11
              },
              {
                "name": "Riverside to Cais do Sodré",
                "area": "Baixa",
                "note": "Flat walk along the Tagus",
                "category": "Walks",
                "day": "Day 3",
                "order": 12
              }
            ],
            "query": {
              "filter": {
                "and": [
                  {
                    "field": "category",
                    "operator": "eq",
                    "value": "{{state.category}}"
                  },
                  {
                    "or": [
                      {
                        "field": "name",
                        "operator": "contains",
                        "value": "{{state.q}}"
                      },
                      {
                        "field": "area",
                        "operator": "contains",
                        "value": "{{state.q}}"
                      }
                    ]
                  }
                ]
              },
              "sort": [
                {
                  "field": "order",
                  "direction": "asc"
                }
              ],
              "pagination": {
                "limit": 100
              }
            }
          }
        ]
      }
    }
  ]
}
```

## How it works

- The search box and the filter write page state (`stateKey`). The source
  reads it in its `query`. An empty value drops its condition, so the first
  option needs nothing special.
- One box searches two fields, `name` and `area`, through `or`.
- `urlState` keeps both in the address, so a reload or a shared link shows
  the same list.
- `repeat` draws the row once per record; `repeatEmpty` shows when none match.
- `keepRow` keeps the two sides of a row side by side on a phone.
- `order` keeps the list in the order it was written.

## What to check

- Pick a kind: only its places show.
- Type in the search box, then clear it: the chosen group's entries return.
- At 390 pixels wide nothing scrolls sideways.
