import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    TextInput,
    PermissionsAndroid,
    Platform
} from 'react-native'
import Header from '../../component/header'
import util from '../../common/utils'
import {check, PERMISSIONS, request} from 'react-native-permissions'
export default class audioScope extends Component{
    constructor(props){
        super(props)
        this.state={
            isAuthorize:false
        }
    }


    componentDidMount() {
        this.getAuth()
    }
    getAuth(){
        if(Platform.OS==='ios'){
            check(PERMISSIONS.IOS.MICROPHONE).then(res=>{
                this.setState({
                    isAuthorize: res==='granted'
                })
            })
        }else{
            PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO).then(res => {
                this.setState({
                    isAuthorize: res
                })
            })
        }

    }

    onAuth(){
        console.log(Platform.OS)
        if(Platform.OS==='ios'){
            request(PERMISSIONS.IOS.MICROPHONE).then(res=>{
                if(res=='granted'){
                    util.onToast('你已成功授权')
                }else{
                    util.onToast('您已拒绝授权')
                }
                let params = this.props.route.params
                params.callback()
            })
        }else{
            let permission = PermissionsAndroid.PERMISSIONS.RECORD_AUDIO
            PermissionsAndroid.request(permission).then(res=>{
                if(res=='granted'){
                    util.onToast('你已成功授权')
                }else{
                    util.onToast('您已拒绝授权')
                }
                let params = this.props.route.params
                params.callback()
            })
        }


    }

    render(){
        return(
            <View style={{flex:1,backgroundColor:"#f7f7f7"}}>
                <Header navigation={this.props.navigation} initObj={{title:'行程录音'}}/>
                <View style={{flex:1}}>
                    <Image
                        source={require('../../static/audio_scope.png')}
                        style={styles.bg_img}
                    />
                    <View style={styles.content}>
                        <Text style={{fontSize:15,color:'#000000',fontWeight:'bold',marginBottom:5}}>保障纠纷取证，预防潜在冲突</Text>
                        <Text style={{fontSize:11,color:"#666666",marginBottom:20}}>录音便于车内纠纷调取证据，预防冲突，震慑潜在或突发犯罪</Text>
                        <Text style={{fontSize:15,color:'#000000',fontWeight:"bold",marginBottom:5}}>录音<Text style={{color:"#FF7B3A"}}>加密保存</Text>，如无纠纷<Text style={{color:"#FF7B3A"}}>30天后自动删除</Text></Text>
                        <Text style={{fontSize:11,color:"#666666",lineHeight:15}}>我们将按照相关法律规定，通过加密保密技术以及严格的录音采集和调取规范，保障乘客及司机的隐私。如无行程纠纷将于7天后自动永久删除</Text>
                    </View>
                </View>
                {
                    !this.state.isAuthorize&&
                    <View style={{paddingHorizontal:15,paddingVertical:12,backgroundColor:"#fff"}}>
                        <TouchableOpacity onPress={()=>this.onAuth()} style={styles.agree_btn}>
                            <Text style={{fontSize:15,color:"#000000"}}>同意授权</Text>
                        </TouchableOpacity>
                    </View>
                }

            </View>
        )
    }
}
const styles = StyleSheet.create({
    bg_img:{
        width:'100%',
        height:util.size.width / 375 * 200
    },
    content:{
        padding:20,
        height:240,
        backgroundColor:"#fff"
    },
    agree_btn:{
        height:45,
        backgroundColor:"#F1B603",
        borderRadius:7.5,
        alignItems:'center',
        justifyContent:'center',
    }
})
