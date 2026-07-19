import express from 'express'
import { resolve } from 'node:path'
import { createApp } from './app.js'

const { app } = createApp()
const port = Number(process.env.PORT ?? 4173)
const dist = resolve('dist')
app.use(express.static(dist))
app.get('*path', (_req, res) => res.sendFile(resolve(dist, 'index.html')))
app.listen(port, () => console.log(`Berk’in Dondurma Rehberi http://localhost:${port} adresinde hazır.`))
