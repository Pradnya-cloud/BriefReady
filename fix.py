p='frontend/app/page.tsx'
s=open(p).read()
old="'http://localhost:8000'"
new="(process.env.NEXT_PUBLIC_API_URL or 'http://localhost:8000')"
s=s.replace(old,new)
open(p,'w').write(s)
print('done')
