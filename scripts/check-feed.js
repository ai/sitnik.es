#!/usr/bin/env node

import { checkFeed } from './lib/feed.js'
import { MyError } from './lib/my-error.js'

checkFeed().catch(MyError.print)
