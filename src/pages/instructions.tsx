import React from "react"
import { Link } from 'react-router-dom';
import { useActiveNetwork } from "../config/prop-reader.tsx"
import step1login from "../images/instructions/1login.jpg"
import step2upload from "../images/instructions/2upload.jpg"
import step3share from "../images/instructions/3share.jpg"
import step4anyonewithlink from "../images/instructions/4anyonewithlink.jpg"
import step5form from "../images/instructions/5form.jpg"
import step6approve from "../images/instructions/6approve.jpg"

export default function InstructionsMain() {
  const { chain } = useActiveNetwork()

  return (
    <div className="instructions-container">
      <h2>How to Mint an NFT</h2>
      
      <div className="prerequisites">
        <h3>What You'll Need:</h3>
        <p>1. Dropbox account</p>
        <p>2. MetaMask Wallet browser extension</p>
        <p>3. {chain.name} ({chain.nativeCurrency.symbol}) crypto tokens</p>
      </div>

      <div className="instruction-step">
        <h3>Step 1 - MetaMask</h3>
        <p>Login to your MetaMask wallet browser extension</p>
        <img src={step1login} alt="Login to MetaMask" className="img-login" />
      </div>

      <div className="instruction-step">
        <h3>Step 2 - Dropbox</h3>
        <p>1. Upload your future NFT's image to Dropbox</p>
        <img src={step2upload} alt="Upload to Dropbox" className="img-upload" />
        
        <p>2. Select your image, click "Share", and click "Copy link"</p>
        <img src={step3share} alt="Dropbox click Share" className="img-share" />
        
        <p>3. Ensure your image is shareable to "Anyone with link"</p>
        <img src={step4anyonewithlink} alt="Dropbox is shareable" className="img-anyone-with-link" />
      </div>

      <div className="instruction-step">
        <h3>Step 3 - Mint Form</h3>
        <p>1. Paste your Dropbox link into the Dropbox Image Link field</p>
        <p>2. Fill out the rest: NFT Name, Description, and Price (enter '0' if not for sale)</p>
        <img src={step5form} alt="Fill out form" className="img-form" />
        <p>3. Click "Mint NFT"</p>
      </div>

      <div className="instruction-step">
        <h3>Step 4 - Approve Transaction</h3>
        <p>MetaMask will ask for your approval. Review the transaction and click "Confirm"</p>
        <img src={step6approve} alt="Click Confirm" className="img-approve" />
      </div>

      <Link to="/mint" className="cta-link">
        Start Minting Your NFT →
      </Link>
    </div>
  )
}