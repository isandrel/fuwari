---
title: Cloudflare 526 on GitHub Pages
published: 2026-04-11
updated: 2026-12-27
description: 'Why Cloudflare 526 appeared on a GitHub Pages site, why it can return around Let’s Encrypt renewal time, and how to fix it.'
image: ''
tags: [Cloudflare, GitHub Pages, SSL, TLS, DNS]
category: 'Development'
draft: false
design:
  outdated:
    enabled: true
---

:::takeaways[In short]
- A **526** in this setup usually points to the Cloudflare-to-origin leg, not the browser side.
- It can return without a new mistake: every certificate renewal tests the DNS setup again.
- To recover, let GitHub Pages validate and provision HTTPS cleanly first, then turn the proxy back on if you still need it.
:::

## The Error That Looked Simpler Than It Was

One morning the site was unavailable behind a terse Cloudflare page: **526 Invalid SSL certificate**. That message sounded precise enough that it was easy to assume one bad certificate would explain everything. But the site was hosted on GitHub Pages, while the custom domain was proxied through Cloudflare.

That changed the debugging process. GitHub Pages was showing certificate provisioning and domain-validation hints, yet the user-facing outage appeared at Cloudflare. The real problem was the full request path, not one isolated layer.

## What 526 Actually Means Here

In this setup, a **526** usually does not mean the browser failed to establish HTTPS with Cloudflare. It means Cloudflare rejected the TLS certificate presented by the **origin** it was trying to reach. In this case, the origin was GitHub Pages.

That is what makes the error easy to misread. One leg may be healthy while the other fails:

```mermaid
flowchart TB
    accTitle: Where a 526 comes from
    accDescr: The browser reaches Cloudflare over healthy HTTPS, but Cloudflare rejects the certificate of the GitHub Pages origin and answers with 526.
    Browser -- HTTPS works --> Cloudflare
    Cloudflare -- certificate rejected: 526 --> Pages[GitHub Pages origin]
```

## The Hidden Conflict Between Cloudflare and GitHub Pages

GitHub Pages manages certificates for custom domains automatically, but it still needs DNS to resolve in a way GitHub can verify while the certificate is being provisioned or renewed. GitHub's documentation says GitHub Pages requests those certificates from **Let's Encrypt** after its DNS checks pass. Those are **90-day certificates**, so the setup is tested again at every renewal instead of only on day one. From February 10, 2027, Let's Encrypt [issues them for 64 days by default](https://letsencrypt.org/2026/10/07/64-day-certs), and for 45 days in 2028, so renewals will come more often.

```mermaid
flowchart TB
    accTitle: Why the error can return at renewal
    accDescr: A certificate comes up for renewal. Then GitHub checks DNS. If the check passes, a new certificate is issued. If GitHub cannot verify DNS, which can happen behind the Cloudflare proxy, provisioning retries or fails and Cloudflare may answer 526.
    Cert[Let's Encrypt certificate] --> Renewal[Renewal is due]
    Renewal --> Check{Can GitHub verify DNS?}
    Check -- yes --> Cert
    Check -- no --> Stuck[Provisioning retries or fails]
    Stuck --> Error[Cloudflare may reject the origin: 526]
```

Once Cloudflare proxying enters the picture, GitHub may have a harder time confirming that the custom domain points at Pages in the way it expects. A reprovisioning cycle, renewal check, or stricter validation pass can expose a DNS dependency that was never reliably satisfied.

:::cards[Two providers, two messages for one problem]
- **GitHub Pages says**

  TLS certificate provisioning, retries, or even **NotServedByPagesError**. Useful, but only what GitHub sees from its side.

- **Cloudflare says**

  **526**. It enforces origin validation and may not accept the certificate currently presented by the GitHub Pages origin.
:::

## The Recovery Sequence That Worked

:::steps[Recovery checklist]
1. **Turn the proxy off for now** Switch the GitHub Pages-related DNS records in Cloudflare to **DNS only** temporarily.
2. **Wait for GitHub Pages** Let it finish domain validation and HTTPS provisioning cleanly.
3. **Confirm HTTPS** Check that it is fully enabled in GitHub Pages.
4. **Turn the proxy back on** Only if you still need it.
:::

If you keep this architecture, **Full** is often more practical than **Full (strict)** here. That tradeoff is specific to GitHub Pages behind Cloudflare, not general TLS advice.

The most useful references were GitHub's guide to [managing a custom domain for your GitHub Pages site](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site), GitHub's notes on [troubleshooting custom domains and GitHub Pages](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/troubleshooting-custom-domains-and-github-pages), Cloudflare's explanation of [Error 526](https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-526/), and Let's Encrypt's documentation that [certificates issued on or after 2026-03-13 have a lifetime of 90 days](https://letsencrypt.org/docs/rate-limits/#certificate-lifetimes). For a community report that closely mirrors this failure mode, [github/pages-health-check#153](https://github.com/github/pages-health-check/issues/153) is worth reading as well.

## Why It Worked Before and Then Suddenly Failed

This is why the problem often feels unfair. If DNS validation is only barely working, or only works when Cloudflare is temporarily out of the way, the setup can look stable for a long time and the next renewal cycle can surface the same problem again.

The outage does not necessarily mean a brand-new mistake. It can mean an old compromise was tested again.

## When I Would Use GitHub Pages vs Cloudflare Pages

:::cards
- **GitHub Pages**

  Still a clean option for a simple site.

  **On a `github.io` subdomain**

- **[Cloudflare Pages](https://developers.cloudflare.com/pages/)**

  Usually the cleaner fit. It avoids putting GitHub Pages behind a Cloudflare proxy and reduces the chance of certificate lifecycle issues between providers.

  **On a custom domain that already relies on Cloudflare for DNS and TLS**
:::

*Updated on December 27, 2026: Let's Encrypt certificates get shorter from February 2027.*
