# eÁFA XSD validation

Baseline: NAV eVAT release [2.0.2](https://github.com/nav-gov-hu/eVAT/releases/tag/2.0.2), not the mutable master branch.

The declaration schema is `src/schemas/hu/gov/nav/vdr/earData.xsd`, namespace `http://schemas.nav.gov.hu/EAR/2.0/data`. It imports EAR/2.0/base and NTCA/1.0/common without schemaLocation. The release tree does not contain the common XSD. Do not silently substitute an unverified common schema.

A production validator must resolve all imports from a reviewed, hash-pinned local bundle, disable network and external entities, and distinguish invalid documents from unavailable schemas or validator failures. XSD validity is not NAV business acceptance.

The internal preparation port remains blocked unless an actual validator is configured. A60 is a separate operation and is not included in this baseline.
