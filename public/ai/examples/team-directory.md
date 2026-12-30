# Example: a team directory with search and a filter

A one-page app for use at work: people filtered by department and searched
by name or role. The people are invented. The data is in the page, so the app works as a `.pwapp` file with no
host and no account. Tested with `@pwfabric/cli` 5.5.0 and Foundation 4.4.3.

## Make it

1. `npx -y @pwfabric/cli@5.5.0 create team-directory`
2. Replace `app/surfaces/home.receipt.json` with the file below.
3. Set `title` in `app/plan.json` and the link label in
   `app/definitions/navigation.json`.
4. Validate, build, package and run, as <https://pwfabric.com/ai/cli.md> says.

## app/surfaces/home.receipt.json

```json
{
  "title": "Team directory",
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
            "text": "Team directory",
            "level": "h1"
          }
        },
        {
          "id": "intro",
          "type": "text",
          "props": {
            "content": "Who does what, and how to reach them. Sample people, not real ones."
          }
        },
        {
          "id": "search",
          "type": "input",
          "props": {
            "type": "search",
            "name": "q",
            "label": "Search people",
            "placeholder": "A name or a role",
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
            "label": "Department",
            "hideLabel": true,
            "stateKey": "category",
            "value": "{{state.category}}",
            "wrap": true,
            "options": [
              {
                "label": "Everyone",
                "value": ""
              },
              {
                "label": "Sales",
                "value": "Sales"
              },
              {
                "label": "Support",
                "value": "Support"
              },
              {
                "label": "Engineering",
                "value": "Engineering"
              },
              {
                "label": "Finance",
                "value": "Finance"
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
                "content": "Nobody matches your search."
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
                        "content": "{{item.role}} · {{item.email}}",
                        "fontSize": 14
                      }
                    }
                  ]
                },
                {
                  "id": "row-right",
                  "type": "text",
                  "props": {
                    "content": "Ext. {{item.ext}}",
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
                "name": "Ada Miller",
                "role": "Head of Sales",
                "email": "ada.miller@example.com",
                "category": "Sales",
                "ext": "101",
                "order": 1
              },
              {
                "name": "Ben Ortiz",
                "role": "Account Manager",
                "email": "ben.ortiz@example.com",
                "category": "Sales",
                "ext": "102",
                "order": 2
              },
              {
                "name": "Chloe Tan",
                "role": "Sales Operations",
                "email": "chloe.tan@example.com",
                "category": "Sales",
                "ext": "103",
                "order": 3
              },
              {
                "name": "Dan Novak",
                "role": "Support Lead",
                "email": "dan.novak@example.com",
                "category": "Support",
                "ext": "201",
                "order": 4
              },
              {
                "name": "Elif Kaya",
                "role": "Support Specialist",
                "email": "elif.kaya@example.com",
                "category": "Support",
                "ext": "202",
                "order": 5
              },
              {
                "name": "Farid Rahimi",
                "role": "Support Specialist",
                "email": "farid.rahimi@example.com",
                "category": "Support",
                "ext": "203",
                "order": 6
              },
              {
                "name": "Grace Lee",
                "role": "Engineering Manager",
                "email": "grace.lee@example.com",
                "category": "Engineering",
                "ext": "301",
                "order": 7
              },
              {
                "name": "Hugo Silva",
                "role": "Frontend Developer",
                "email": "hugo.silva@example.com",
                "category": "Engineering",
                "ext": "302",
                "order": 8
              },
              {
                "name": "Ines Costa",
                "role": "Backend Developer",
                "email": "ines.costa@example.com",
                "category": "Engineering",
                "ext": "303",
                "order": 9
              },
              {
                "name": "Jonas Berg",
                "role": "Quality Engineer",
                "email": "jonas.berg@example.com",
                "category": "Engineering",
                "ext": "304",
                "order": 10
              },
              {
                "name": "Kemal Demir",
                "role": "Finance Manager",
                "email": "kemal.demir@example.com",
                "category": "Finance",
                "ext": "401",
                "order": 11
              },
              {
                "name": "Lena Fischer",
                "role": "Accountant",
                "email": "lena.fischer@example.com",
                "category": "Finance",
                "ext": "402",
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
                        "field": "role",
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
- One box searches two fields, `name` and `role`, through `or`.
- `urlState` keeps both in the address, so a reload or a shared link shows
  the same list.
- `repeat` draws the row once per record; `repeatEmpty` shows when none match.
- `keepRow` keeps the two sides of a row side by side on a phone.
- `order` keeps the list in the order it was written.

## What to check

- Pick a department: only its people show.
- Type in the search box, then clear it: the chosen group's entries return.
- At 390 pixels wide nothing scrolls sideways.

## Before real use

This example carries its people in the page. Everything in the app's files is
public to whoever opens it, so use it as a demo only. A real directory needs
sign-in and records on a host: <https://pwfabric.com/self-host/>. Use at work
also needs a commercial licence: <https://pwfabric.com/licence/>.
