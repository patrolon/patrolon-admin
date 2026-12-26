#!/bin/sh
# Writes the real IP settings from TRUSTED_PROXIES. Empty means trust nobody.
set -euf

out=/tmp/trusted-proxies.conf
: > "$out"

for range in $(printf '%s' "${TRUSTED_PROXIES:-}" | tr ',' ' '); do
	case $range in
		*[!0-9a-fA-F.:/]*)
			echo "TRUSTED_PROXIES: invalid entry: $range" >&2
			exit 1
			;;
	esac
	echo "set_real_ip_from $range;" >> "$out"
done

if [ -s "$out" ]; then
	printf 'real_ip_header X-Forwarded-For;\nreal_ip_recursive on;\n' >> "$out"
fi
