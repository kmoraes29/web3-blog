/* pages/_app.js */
import '../styles/globals.css'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { css } from '@emotion/css'
import { ethers } from 'ethers'
import Web3Modal from 'web3modal'
import WalletConnectProvider from '@walletconnect/web3-provider'
import { AccountContext } from '../context.js'
import { ownerAddress } from '../config'
import 'easymde/dist/easymde.min.css'

function MyApp({ Component, pageProps }) {
  const [account, setAccount] = useState(null)
  const [web3Modal, setWeb3Modal] = useState(null)

  useEffect(() => {
    const modal = new Web3Modal({
      cacheProvider: true,   // remember previous connection
      providerOptions: {
        walletconnect: {
          package: WalletConnectProvider,
          options: {
            infuraId: "de39740245874013900e344f1e6e2849"

          },
        },
      },
    })
    setWeb3Modal(modal)

    // Auto-connect if already cached
    if (modal.cachedProvider) {
      connect(modal)
    }
  }, [])

  async function connect(modal = web3Modal) {
    try {
      const connection = await modal.connect()
      const provider = new ethers.providers.Web3Provider(connection)

      // Explicitly request accounts
      await provider.send("eth_requestAccounts", [])
      const signer = provider.getSigner()
      const address = await signer.getAddress()

      setAccount(address)

      // Listen for account/network changes
      connection.on("accountsChanged", (accounts) => {
        if (accounts.length > 0) {
          setAccount(accounts[0])
        } else {
          setAccount(null)
        }
      })

      connection.on("chainChanged", () => {
        window.location.reload()
      })

    } catch (err) {
      console.log("error connecting:", err)
    }
  }

  return (
    <div>
      <nav className={nav}>
        <div className={header}>
          <Link href="/">
            <img
              src='/logo.svg'
              alt="React Logo"
              style={{ width: '50px' }}
            />
          </Link>
          <Link href="/">
            <div className={titleContainer}>
              <h2 className={title}>Full Stack</h2>
              <p className={description}>WEB3</p>
            </div>
          </Link>
          {!account && (
            <div className={buttonContainer}>
              <button className={buttonStyle} onClick={() => connect()}>
                Connect
              </button>
            </div>
          )}
          {account && <p className={accountInfo}>{account}</p>}
        </div>
        <div className={linkContainer}>
          <Link href="/" className={link}>
            Home
          </Link>
          {(account === ownerAddress) && (
            <Link href="/create-post" className={link}>
              Create Post
            </Link>
          )}
        </div>
      </nav>
      <div className={container}>
        <AccountContext.Provider value={account}>
          <Component {...pageProps} connect={connect} />
        </AccountContext.Provider>
      </div>
    </div>
  )
}

const accountInfo = css`
  width: 100%;
  display: flex;
  flex: 1;
  justify-content: flex-end;
  font-size: 12px;
`

const container = css`
  padding: 40px;
`

const linkContainer = css`
  padding: 30px 60px;
  background-color: #fafafa;
`

const nav = css`
  background-color: white;
`

const header = css`
  display: flex;
  border-bottom: 1px solid rgba(0, 0, 0, .075);
  padding: 20px 30px;
`

const description = css`
  margin: 0;
  color: #999999;
`

const titleContainer = css`
  display: flex;
  flex-direction: column;
  padding-left: 15px;
`

const title = css`
  margin-left: 30px;
  font-weight: 500;
  margin: 0;
`

const buttonContainer = css`
  width: 100%;
  display: flex;
  flex: 1;
  justify-content: flex-end;
`

const buttonStyle = css`
  background-color: #fafafa;
  outline: none;
  border: none;
  font-size: 18px;
  padding: 16px 70px;
  border-radius: 15px;
  cursor: pointer;
  box-shadow: 7px 7px rgba(0, 0, 0, .1);
`

const link = css`
  margin: 0px 40px 0px 0px;
  font-size: 16px;
  font-weight: 400;
`

export default MyApp
