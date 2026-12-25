#!/usr/bin/env bash
# bash tests/together/stand.sh <museum>: builds the museum (main of its public repository) and Sutradhar, and starts both over
# one empty database. For a throwaway Linux machine only: it writes /etc/hosts. No real setting, no address of a live museum.
set -euo pipefail
id=$1; root=$PWD; work=$RUNNER_TEMP/together; mkdir -p "$work"
repository=$(node -e "import('./tests/together/museums.mjs').then(({MUSEUMS: m}) => console.log(m['$id'].repository))")
office=https://sutradhar.museum.test; site=https://$id.museum.test
say() { echo "== $(date +%T) $*"; }

say certificate and names
openssl req -x509 -newkey rsa:2048 -nodes -days 2 -keyout "$work/ca.key" -out "$work/ca.pem" -subj "/CN=only this run" -addext basicConstraints=critical,CA:TRUE 2>/dev/null
openssl req -newkey rsa:2048 -nodes -keyout "$work/key.pem" -out "$work/one.csr" -subj "/CN=museum.test" 2>/dev/null
openssl x509 -req -in "$work/one.csr" -CA "$work/ca.pem" -CAkey "$work/ca.key" -CAcreateserial -days 2 -out "$work/cert.pem" -extfile <(echo "subjectAltName=DNS:*.museum.test,DNS:accounts.google.com,DNS:www.googleapis.com") 2>/dev/null
echo "127.0.0.1 $id.museum.test sutradhar.museum.test www.googleapis.com" | sudo tee -a /etc/hosts > /dev/null
sudo sysctl -q net.ipv4.ip_unprivileged_port_start=443

say "the museum as it is released"
git clone -q --depth 1 --branch main "$repository" "$work/museum"; cd "$work/museum"
git log -1 --format='%H %s' | tee "$work/museum-commit.log"
# our copy of its checks is made from this one; a museum may have been released since
echo "museums/$id was made from $(node -p "JSON.parse(require('fs').readFileSync('$root/museums/$id/manifest.json')).source.commit")"
major=$(node -p "parseInt(require('./package.json').engines?.node ?? '24')")
bin=$(ls -d "$RUNNER_TOOL_CACHE"/node/"$major".*/x64/bin | tail -1); own=$bin:$PATH; echo "with Node $major"
PATH=$own npm ci --no-audit --no-fund > "$work/museum-ci.log" 2>&1 || { tail -30 "$work/museum-ci.log"; exit 1; }

db=postgresql://postgres:postgres@127.0.0.1:5432/museums
secret=$(openssl rand -hex 24)
museum_env=(PATH="$own" DATABASE_URL="$db" DATABASE_SSL=disable STONE_REMOTE_DB=postgres@127.0.0.1:5432/museums ADMIN_EMAIL=owner@example.org ADMIN_PASSWORD="$(openssl rand -hex 16)" MASTER_ADMIN_EMAILS=owner@example.org
  SUTRADHAR_URL=$office NEXT_PUBLIC_SUTRADHAR_ORIGIN=$office SUTRADHAR_PREVIEW_SECRET="$secret" SUTRADHAR_VALUES=1 NODE_EXTRA_CA_CERTS="$work/ca.pem")
office_env=(DATABASE_URL="$db" DATABASE_SSL=disable GOOGLE_CLIENT_ID=only-for-this-run MASTER_ADMIN_EMAILS=owner@example.org SUTRADHAR_ADDRESS=$office SUTRADHAR_DOORS="$id=$site"
  SUTRADHAR_PREVIEW_SECRET="$secret" SUTRADHAR_SEAL="$(openssl rand -hex 24)" NODE_EXTRA_CA_CERTS="$work/ca.pem")

say the museum builds
env "${museum_env[@]}" npm run build > "$work/museum-build.log" 2>&1 || { tail -40 "$work/museum-build.log"; exit 1; }
say "the museum's tables and content, then Sutradhar's tables"
env "${museum_env[@]}" npm run db:migrate
cd "$root"
env "${office_env[@]}" npm run db:migrate
say Sutradhar builds
# in this checkout only: the museum of this run in the place of the live one
node -e "const f = 'museums/$id/manifest.json', fs = require('fs'), m = JSON.parse(fs.readFileSync(f)); m.address = '$site'; fs.writeFileSync(f, JSON.stringify(m))"
env "${office_env[@]}" npm run build > "$work/office-build.log" 2>&1 || { tail -40 "$work/office-build.log"; exit 1; }

say all three start
nohup node tests/together/net.mjs "$id" "$work" > "$work/net.log" 2>&1 &
(cd "$work/museum" && exec nohup env "${museum_env[@]}" npx next start -p 3001 > "$work/museum.log" 2>&1) &
nohup env "${office_env[@]}" npx next start -p 3002 > "$work/office.log" 2>&1 &
for i in $(seq 1 60); do
  if curl -fs --cacert "$work/ca.pem" -o /dev/null "$site/robots.txt" && curl -fsS --cacert "$work/ca.pem" "$site/sutradhar/api/auth/options"; then say it stands; exit 0; fi
  sleep 2
done
tail -30 "$work"/{net,museum,office}.log; exit 1
