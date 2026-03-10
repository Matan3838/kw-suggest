# Google Ads API Developer Token Application - Design Documentation

Note: This tool is used internally by our agency team. Screenshots and mockups of the tool are included below.

## Company Name

[YOUR AGENCY NAME]

## Business Model

Our company operates a digital marketing agency that provides keyword research and content strategy services to our clients. We manage SEO and content campaigns across multiple client websites, helping them identify trending search topics and optimize their content accordingly. All API usage is performed on behalf of our agency's managed Google Ads accounts.

## Tool Access/Use

Our tool is an internal keyword research and trend analysis platform used exclusively by employees and strategists within our agency. The tool will:

- Allow our team to discover trending keywords across multiple languages (starting with Hebrew and English)
- Display search volume data alongside keyword trends to help prioritize content opportunities for our clients
- Generate keyword research reports that our strategists share with clients during strategy meetings
- Clients do not have direct access to the tool; they receive reports and recommendations from our team

The tool runs automated data collection on a weekly schedule to keep keyword volume data up to date.

## Tool Design

Our tool collects keyword suggestions from Google Autocomplete and stores them in our internal PostgreSQL database. To enrich these keywords with search volume data, we use the Google Ads API's Keyword Plan Idea Service (`KeywordPlanIdeaService.GenerateKeywordIdeas`).

**Data flow:**
1. Our scraper collects keyword suggestions from Google Autocomplete daily and stores them in our database
2. A weekly scheduled job sends batches of keywords (up to 700 per request) to the Google Ads API to retrieve average monthly search volumes
3. The search volume data is stored in our database alongside the keyword trend data
4. Our internal dashboard displays keywords with their search volumes, trend direction, and categorization

**Technical details:**
- Keywords are sent in batches to `GenerateKeywordIdeas` to respect rate limits
- We only read data from the API (search volumes); we do not create or modify any campaigns or ads
- The weekly sync runs automatically via a scheduled cron job
- All data is stored in our internal Supabase PostgreSQL database

## API Services Called

- **KeywordPlanIdeaService.GenerateKeywordIdeas** - To retrieve average monthly search volume metrics for keywords discovered through our trend analysis. This is the only API service we use.

## Rate Limiting and Responsible Usage

- We batch keyword requests (up to 700 keywords per API call) to minimize the number of API calls
- Volume data is fetched weekly (not daily) to reduce API usage
- We implement exponential backoff on errors
- We cache results in our database and do not re-fetch volumes for keywords that already have data for the current period

## Tool Mockups

### 1. Overview Dashboard

The main dashboard shows keyword trend statistics and a table of trending keywords. Stats cards display total keywords tracked, new keywords discovered this week, total data snapshots, and last scrape run status.

```
+------------------------------------------------------------------+
|  Keyword Trends                                                    |
|  Discover trending search queries from Google Autocomplete         |
|                                                                    |
|  +----------------+  +----------------+  +------------------+      |
|  | Total Keywords  |  | New This Week  |  | Total Snapshots  |     |
|  |     2,100       |  |      145       |  |     4,200        |     |
|  +----------------+  +----------------+  +------------------+      |
|                                                                    |
|  Trending Keywords                                                 |
|  +------+------------------+--------+----------+----------+-----+  |
|  | Rank | Keyword          | Type   | Category | Volume   | +/- |  |
|  +------+------------------+--------+----------+----------+-----+  |
|  |  1   | keyword text     | what   | Tech     | 12,100   | NEW |  |
|  |  2   | keyword text     | how    | Health   |  8,400   | +3  |  |
|  |  3   | keyword text     | why    | Finance  |  5,200   | -1  |  |
|  |  ...                                                          |  |
|  +------+------------------+--------+----------+----------+-----+  |
|                                                                    |
|  Recently Discovered                                               |
|  [keyword 1] [keyword 2] [keyword 3] [keyword 4] [keyword 5]      |
+------------------------------------------------------------------+
```

### 2. Explore / Filter Page

Allows team members to filter keywords by language, question type (how/what/why/when/where), and topic category. Results are displayed in a sortable table with search volume from the Google Ads API.

```
+------------------------------------------------------------------+
|  Explore Keywords                                                  |
|  Browse and filter keywords by language, type, and category        |
|                                                                    |
|  Language: [Hebrew v]  Type: [All v]  Category: [All v]            |
|                                                                    |
|  Results (847)                                                     |
|  +------+------------------+--------+----------+----------+-----+  |
|  | Rank | Keyword          | Type   | Category | Volume   | +/- |  |
|  +------+------------------+--------+----------+----------+-----+  |
|  |  1   | keyword text     | what   | Tech     | 12,100   | +5  |  |
|  |  2   | keyword text     | how    | Health   |  8,400   | +3  |  |
|  |  ...                                                          |  |
|  +------+------------------+--------+----------+----------+-----+  |
+------------------------------------------------------------------+
```

### 3. Keyword Detail Page

Shows individual keyword trend over time, including a line chart of search volume and autocomplete position history. The search volume data displayed here comes from the Google Ads API.

```
+------------------------------------------------------------------+
|  < Back                                                            |
|                                                                    |
|  "keyword text"                                                    |
|  Category: Technology  |  Type: How  |  Language: Hebrew           |
|                                                                    |
|  Search Volume Over Time          Position Over Time               |
|  [LINE CHART]                     [LINE CHART]                     |
|  12k |    *                       1 |          *                   |
|  10k |   * *     *                2 |    *   *                     |
|   8k |  *   *   * *              3 | *   * *                      |
|   6k | *     * *   *             4 |*     *                        |
|      +------------>               +------------>                   |
|      Jan  Feb  Mar                Jan  Feb  Mar                    |
|                                                                    |
|  Snapshot History                                                  |
|  +----------+----------+----------+                                |
|  | Date     | Volume   | Position |                                |
|  +----------+----------+----------+                                |
|  | Mar 8    | 12,100   |    1     |                                |
|  | Mar 7    | 11,800   |    2     |                                |
|  | Mar 6    | 10,500   |    1     |                                |
|  +----------+----------+----------+                                |
+------------------------------------------------------------------+
```
